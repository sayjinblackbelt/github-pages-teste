export function upsertProduct(data,record){const index=data.products.findIndex(p=>p.id===record.id);if(index>=0)data.products[index]=record;else data.products.push(record);return record;}
export function archiveProduct(data,id){data.products=data.products.map(p=>p.id===id?{...p,active:false}:p);}
