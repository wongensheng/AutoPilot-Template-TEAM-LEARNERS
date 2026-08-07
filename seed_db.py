import pandas as pd
from sqlalchemy import create_engine

# Connect to the local PostgreSQL database
DATABASE_URL = "postgresql://user:password@localhost:5432/postgres"
engine = create_engine(DATABASE_URL)

# Load the Master Spreadsheet directly
file_path = 'sales_enterprise_export.xlsx'
print("Starting database seeding...")

xls = pd.ExcelFile(file_path)

# Iterate through every sheet and push to PostgreSQL
for sheet_name in xls.sheet_names:
    print(f"Uploading table: {sheet_name}...")
    df = pd.read_excel(xls, sheet_name=sheet_name)
    
    # Convert column names to lowercase
    df.columns = [c.lower() for c in df.columns]
    
    # Write the dataframe to the database
    df.to_sql(sheet_name.lower(), engine, if_exists='replace', index=False)

print("✅ Success! All tables are now live in your PostgreSQL database.")
