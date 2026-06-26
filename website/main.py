import csv
import time
import pandas as pd

result = []
start_time = time.perf_counter()
uniq = set()

def naive():
    counter = 0
    with open('edges.csv') as h:
        reader = csv.reader(h)
        for row in reader:
            uniq.add(row[2])
            counter += 1

    uniq_list = sorted(list(uniq))
    
    with open('out.csv', 'w') as h:
        writer = csv.writer(h)
        for item in uniq_list:
            writer.writerow([item])

def pandas_imp():
    df = pd.read_parquet('etymologies.parquet')
    cur = 'village'
    cur_lang = 'english'
    for _ in range(10):
        filtered = df[(df['term1'] == cur) & (df['lang1'] == cur_lang)]
        print(filtered)
        cur = filtered.iat[0, 4]
        cur_lang = filtered.iat[0, 5]
    # print(df['relationship_type'].unique())

pandas_imp()

end_time = time.perf_counter()
print(end_time - start_time)
