import sys
import os

# Ensure the script can find the 'app' module from your root directory
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import text
from app.core.database import get_db

def find_golden_contact():
    # Retrieve the active database session
    db = next(get_db())
    
    # Calculate the base ICP score using the exact FINHACK Track 4 weights
    query = text("""
        SELECT 
            c.id AS contact_id, 
            c.name,
            a.industry,
            a.employees,
            c.title,
            a.billing_country,
            (
                (CASE WHEN a.industry = 'Manufacturing' THEN 25 
                      WHEN a.industry = 'Logistics' THEN 20 ELSE 0 END) +
                (CASE WHEN a.employees > 500 THEN 20 ELSE 0 END) +
                (CASE WHEN c.title ILIKE '%VP%' THEN 20 
                      WHEN c.title ILIKE '%Head%' THEN 15 ELSE 0 END) +
                (CASE WHEN a.billing_country IN ('MY', 'SG') THEN 15 ELSE 0 END)
            ) as icp_score
        FROM contacts c
        JOIN accounts a ON c.account_id = a.id
        ORDER BY icp_score DESC;
    """)
    
    try:
        results = db.execute(query).fetchall()
        print("\n=== GOLDEN CONTACT CANDIDATES FOR LIVE DEMO ===")
        print("Target: Find a contact with a score between 70 and 85\n")
        
        candidates_found = False
        for row in results:
            if 70 <= row.icp_score <= 85:
                candidates_found = True
                print(f"Contact ID: {row.contact_id}")
                print(f"Name:       {row.name}")
                print(f"Score:      {row.icp_score}")
                print(f"Profile:    {row.title} at {row.industry} ({row.billing_country}, {row.employees} employees)")
                print("-" * 50)
                
        if not candidates_found:
            print("No contacts found in the 70-85 range. Check your database seeding.")
            
    except Exception as e:
        print(f"\n[!] Error querying database: {e}")
        print("[!] Make sure your database container is running and seeded.")
    finally:
        db.close()

if __name__ == "__main__":
    find_golden_contact()