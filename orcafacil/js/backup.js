import {exportBackup,validateBackup} from "./storage.js";
export {exportBackup,validateBackup};
export async function readBackupFile(file){
  if(!file||file.size>5*1024*1024)throw new Error("O arquivo de backup deve ter até 5 MB.");
  const text=await file.text();
  let parsed;try{parsed=JSON.parse(text);}catch{throw new Error("O arquivo não contém JSON válido.");}
  return validateBackup(parsed);
}
