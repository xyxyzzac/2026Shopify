from openpyxl import load_workbook
import io
wb=load_workbook(r"stores/tz10ag-fj/data/spu-2026-11-28/Glomyx-智能灯-SPU清单-2026-11-28.xlsx")
out=[]
out.append("SHEETS="+str(wb.sheetnames))
for name in wb.sheetnames:
    ws=wb[name]
    out.append(f"--{name} rows={ws.max_row} cols={ws.max_column}")
    for r in ws.iter_rows(min_row=1,max_row=min(ws.max_row,8)):
        out.append(" | ".join("" if c.value is None else str(c.value) for c in r))
io.open("stores/tz10ag-fj/data/spu-2026-11-28/_check.txt","w",encoding="utf-8").write("\n".join(out))
print("WROTE")