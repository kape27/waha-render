#!/usr/bin/env node
/**
 * Script de test de connexion PostgreSQL
 * Usage: node test-postgres-connection.js "postgresql://user:pass@host/db"
 */

const { Client } = require('pg');

// Couleurs pour le terminal
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(color, symbol, message) {
  console.log(`${colors[color]}${symbol} ${message}${colors.reset}`);
}

async function testConnection(connectionString) {
  log('blue', '🔍', 'Test de connexion PostgreSQL...');
  console.log(`${colors.cyan}URL: ${connectionString.replace(/:[^:@]+@/, ':***@')}${colors.reset}`);
  console.log('');

  const client = new Client({
    connectionString,
    // Timeout de connexion
    connectionTimeoutMillis: 10000,
  });

  try {
    // Test de connexion
    log('yellow', '⏳', 'Connexion en cours...');
    await client.connect();
    log('green', '✅', 'Connexion établie !');
    console.log('');

    // Test de requête simple
    log('yellow', '⏳', 'Test de requête...');
    const result = await client.query('SELECT NOW(), version()');
    
    log('green', '✅', 'Requête réussie !');
    console.log('');
    
    // Afficher les informations
    log('blue', '📊', 'Informations du serveur:');
    console.log(`   Timestamp: ${result.rows[0].now}`);
    console.log(`   Version: ${result.rows[0].version.split(' ')[0]} ${result.rows[0].version.split(' ')[1]}`);
    console.log('');

    // Test des permissions (tables + création de base requise par WAHA)
    log('yellow', '⏳', 'Test des permissions...');

    try {
      const roleResult = await client.query(
        'SELECT rolcreatedb FROM pg_roles WHERE rolname = current_user'
      );
      const canCreateDb = roleResult.rows[0]?.rolcreatedb === true;
      if (canCreateDb) {
        log('green', '✅', 'Droit CREATEDB OK (WAHA peut créer ses bases waha_*)');
      } else {
        log('red', '❌', 'Le rôle ne peut pas créer de bases (WAHA en a besoin)');
        console.log('   • Accordez CREATEDB au rôle ou utilisez le stockage local');
      }
    } catch (err) {
      log('yellow', '⚠️', `Vérification CREATEDB impossible: ${err.message}`);
    }

    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS waha_test_connection (
          id SERIAL PRIMARY KEY,
          test_time TIMESTAMP DEFAULT NOW()
        )
      `);
      
      await client.query('INSERT INTO waha_test_connection DEFAULT VALUES');
      const countResult = await client.query('SELECT COUNT(*) FROM waha_test_connection');
      
      log('green', '✅', `Permissions OK (${countResult.rows[0].count} entrées de test)`);
      
      // Nettoyer
      await client.query('DROP TABLE waha_test_connection');
      
    } catch (err) {
      if (err.code === '42501') {
        log('red', '❌', 'Permissions insuffisantes pour créer des tables');
      } else {
        log('yellow', '⚠️', `Erreur de permissions: ${err.message}`);
      }
    }
    
    console.log('');
    log('green', '🎉', 'Tous les tests ont réussi !');
    console.log('');
    log('blue', '💡', 'Cette connexion est prête pour WAHA');
    
  } catch (err) {
    console.log('');
    log('red', '❌', 'Erreur de connexion');
    console.log('');
    
    // Diagnostics détaillés
    if (err.code === 'ECONNREFUSED') {
      log('yellow', '🔧', 'Problème: Le serveur refuse la connexion');
      console.log('   • Vérifiez que l\'hôte et le port sont corrects');
      console.log('   • Vérifiez que PostgreSQL est démarré');
      console.log('   • Vérifiez les restrictions IP/firewall');
    } else if (err.code === 'ENOTFOUND') {
      log('yellow', '🔧', 'Problème: Hôte introuvable');
      console.log('   • Vérifiez l\'orthographe du nom d\'hôte');
      console.log('   • Vérifiez votre connexion Internet');
    } else if (err.code === '28P01') {
      log('yellow', '🔧', 'Problème: Authentification échouée');
      console.log('   • Vérifiez le nom d\'utilisateur et le mot de passe');
      console.log('   • Encodez les caractères spéciaux dans l\'URL');
    } else if (err.code === '28000') {
      log('yellow', '🔧', 'Problème: SSL/TLS requis');
      console.log('   • Ajoutez ?sslmode=require à l\'URL');
    } else if (err.code === '3D000') {
      log('yellow', '🔧', 'Problème: Base de données inexistante');
      console.log('   • Créez la base de données "waha"');
      console.log('   • Ou modifiez le nom dans l\'URL');
    } else {
      log('yellow', '🔧', `Problème: ${err.code || 'Erreur inconnue'}`);
      console.log(`   • Message: ${err.message}`);
    }
    
    console.log('');
    process.exit(1);
    
  } finally {
    await client.end();
  }
}

// Point d'entrée
async function main() {
  console.log('');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  Test de connexion PostgreSQL pour WAHA');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('');

  // Récupérer l'URL depuis les arguments ou variable d'environnement
  const connectionString =
    process.argv[2] ||
    process.env.WHATSAPP_SESSIONS_POSTGRESQL_URL ||
    process.env.DATABASE_URL;

  if (!connectionString) {
    log('red', '❌', 'URL de connexion manquante');
    console.log('');
    console.log('Usage:');
    console.log('  node test-postgres-connection.js "postgresql://user:pass@host/db"');
    console.log('');
    console.log('Ou définissez la variable d\'environnement:');
    console.log('  export WHATSAPP_SESSIONS_POSTGRESQL_URL="postgresql://..."');
    console.log('  node test-postgres-connection.js');
    console.log('');
    process.exit(1);
  }

  await testConnection(connectionString);
}

// Installer pg si nécessaire
try {
  require('pg');
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
} catch (err) {
  console.log('');
  log('red', '❌', 'Module "pg" non installé');
  console.log('');
  console.log('Installation requise:');
  console.log('  npm install pg');
  console.log('');
  process.exit(1);
}
