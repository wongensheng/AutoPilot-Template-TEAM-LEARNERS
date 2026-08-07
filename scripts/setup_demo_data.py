import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sqlalchemy import text
from app.core.database import get_db

def setup_demo_data():
    db = next(get_db())
    try:
        print("🛠️ Creating custom tables for the demo...")
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS accounts (
                id VARCHAR PRIMARY KEY,
                name VARCHAR,
                industry VARCHAR,
                employees INTEGER,
                billing_country VARCHAR
            );
        """))
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS contacts (
                id VARCHAR PRIMARY KEY,
                account_id VARCHAR,
                name VARCHAR,
                title VARCHAR,
                email VARCHAR
            );
        """))

        print("🧹 Clearing old data...")
        db.execute(text("DELETE FROM contacts;"))
        db.execute(text("DELETE FROM accounts;"))

        print("💉 Injecting Golden Test Cases...")
        # Insert Target Accounts
        db.execute(text("""
            INSERT INTO accounts (id, name, industry, employees, billing_country) VALUES 
            ('ACC-999', 'Apex Manufacturing', 'Manufacturing', 800, 'MY'),
            ('ACC-777', 'Swift Freight SG', 'Logistics', 600, 'SG');
        """))

        # Insert Target Contacts
        # Elena scores exactly 80 (Manufacturing 25 + Emp 20 + VP 20 + MY 15 = 80)
        # Tariq scores exactly 70 (Logistics 20 + Emp 20 + Head 15 + SG 15 = 70)
        db.execute(text("""
            INSERT INTO contacts (id, account_id, name, title, email) VALUES 
            ('CON-80', 'ACC-999', 'Elena Rostova', 'VP of Engineering', 'elena@apex.my'),
            ('CON-70', 'ACC-777', 'Tariq Aziz', 'Head of Operations', 'tariq@swift.sg');
        """))

        db.commit()
        print("✅ Success! Database is locked and loaded for the live demo.")
    except Exception as e:
        db.rollback()
        print(f"❌ Database error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    setup_demo_data()