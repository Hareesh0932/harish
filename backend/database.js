import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'property_intelligence.db');

let db;

export function initDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        reject(err);
        return;
      }
      
      // Create tenants table
      db.run(`
        CREATE TABLE IF NOT EXISTS tenants (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          lease_end_date TEXT NOT NULL,
          payment_history_score INTEGER NOT NULL,
          maintenance_requests INTEGER NOT NULL,
          satisfaction_score INTEGER NOT NULL
        )
      `, (err) => {
        if (err) {
          reject(err);
          return;
        }
        
        // Create maintenance table
        db.run(`
          CREATE TABLE IF NOT EXISTS maintenance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            unit_id TEXT NOT NULL,
            last_service_date TEXT NOT NULL,
            issue_count_last_6_months INTEGER NOT NULL,
            property_age INTEGER NOT NULL
          )
        `, (err) => {
          if (err) {
            reject(err);
            return;
          }
          
          // Create pricing table
          db.run(`
            CREATE TABLE IF NOT EXISTS pricing (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              unit_id TEXT NOT NULL,
              current_rent REAL NOT NULL,
              occupancy_rate REAL NOT NULL,
              local_market_avg REAL NOT NULL
            )
          `, (err) => {
            if (err) {
              reject(err);
              return;
            }
            console.log('Database initialized successfully');
            resolve();
          });
        });
      });
    });
  });
}

export function seedDatabase() {
  return new Promise((resolve, reject) => {
    // Clear existing data
    db.run('DELETE FROM tenants', (err) => {
      if (err) {
        reject(err);
        return;
      }
      
      db.run('DELETE FROM maintenance', (err) => {
        if (err) {
          reject(err);
          return;
        }
        
        db.run('DELETE FROM pricing', (err) => {
          if (err) {
            reject(err);
            return;
          }
          
          // Seed tenants
          const insertTenant = db.prepare(`
            INSERT INTO tenants (name, lease_end_date, payment_history_score, maintenance_requests, satisfaction_score)
            VALUES (?, ?, ?, ?, ?)
          `);
          
          const tenants = [
            ['John Smith', '2024-06-15', 95, 2, 88],
            ['Sarah Johnson', '2024-07-20', 78, 5, 72],
            ['Michael Brown', '2024-05-10', 100, 0, 95],
            ['Emily Davis', '2024-08-30', 65, 8, 60],
            ['David Wilson', '2024-09-12', 88, 3, 85],
            ['Lisa Anderson', '2024-06-25', 92, 1, 90],
            ['Robert Taylor', '2024-07-05', 55, 12, 50],
            ['Jennifer Martinez', '2024-08-15', 85, 4, 80],
            ['William Garcia', '2024-09-20', 70, 6, 65],
            ['Amanda Lee', '2024-10-01', 98, 1, 92]
          ];
          
          let tenantIndex = 0;
          const insertNextTenant = () => {
            if (tenantIndex >= tenants.length) {
              // Seed maintenance
              const insertMaintenance = db.prepare(`
                INSERT INTO maintenance (unit_id, last_service_date, issue_count_last_6_months, property_age)
                VALUES (?, ?, ?, ?)
              `);
              
              const maintenance = [
                ['UNIT-101', '2024-01-15', 1, 5],
                ['UNIT-102', '2023-11-20', 3, 8],
                ['UNIT-103', '2024-02-10', 0, 2],
                ['UNIT-104', '2023-09-05', 7, 15],
                ['UNIT-105', '2024-03-22', 2, 4],
                ['UNIT-201', '2023-12-18', 4, 10],
                ['UNIT-202', '2024-01-30', 1, 3],
                ['UNIT-203', '2023-08-12', 9, 18],
                ['UNIT-204', '2024-02-25', 2, 6],
                ['UNIT-205', '2024-03-10', 0, 1]
              ];
              
              let maintenanceIndex = 0;
              const insertNextMaintenance = () => {
                if (maintenanceIndex >= maintenance.length) {
                  // Seed pricing
                  const insertPricing = db.prepare(`
                    INSERT INTO pricing (unit_id, current_rent, occupancy_rate, local_market_avg)
                    VALUES (?, ?, ?, ?)
                  `);
                  
                  const pricing = [
                    ['UNIT-101', 1200, 0.95, 1250],
                    ['UNIT-102', 1100, 0.88, 1200],
                    ['UNIT-103', 1350, 1.0, 1300],
                    ['UNIT-104', 1000, 0.75, 1150],
                    ['UNIT-105', 1400, 0.92, 1350],
                    ['UNIT-201', 1250, 0.85, 1280],
                    ['UNIT-202', 1300, 0.98, 1320],
                    ['UNIT-203', 950, 0.65, 1100],
                    ['UNIT-204', 1450, 0.90, 1400],
                    ['UNIT-205', 1500, 1.0, 1450]
                  ];
                  
                  let pricingIndex = 0;
                  const insertNextPricing = () => {
                    if (pricingIndex >= pricing.length) {
                      console.log('Database seeded successfully');
                      resolve();
                    } else {
                      insertPricing.run(...pricing[pricingIndex], (err) => {
                        if (err) {
                          reject(err);
                          return;
                        }
                        pricingIndex++;
                        insertNextPricing();
                      });
                    }
                  };
                  insertNextPricing();
                } else {
                  insertMaintenance.run(...maintenance[maintenanceIndex], (err) => {
                    if (err) {
                      reject(err);
                      return;
                    }
                    maintenanceIndex++;
                    insertNextMaintenance();
                  });
                }
              };
              insertNextMaintenance();
            } else {
              insertTenant.run(...tenants[tenantIndex], (err) => {
                if (err) {
                  reject(err);
                  return;
                }
                tenantIndex++;
                insertNextTenant();
              });
            }
          };
          insertNextTenant();
        });
      });
    });
  });
}

export function getDb() {
  return db;
}

// Helper functions to promisify database operations
export function dbAll(query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export function dbRun(query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}
