import {notFound,redirect} from 'next/navigation';
import catalog from '@/lib/hospital-catalog.json';
import HospitalApp from './hospital-app';
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const {id}=await params;return {title:(catalog.find(h=>h.id===id)?.name||'병원')+' 통합간병 앱'};}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(id==='snubh')redirect('/');
 const listedHospital=catalog.find(h=>h.id===id);
 const hiraHwahong=catalog.find(h=>h.id==='hira-68b405cc9ea30556');
 const hospital=id==='hospital-186'&&hiraHwahong&&listedHospital
  ? {...hiraHwahong,...listedHospital,id:listedHospital.id,name:listedHospital.name}
  : listedHospital;
 if(!hospital)notFound();
 if(hospital.name==='혜민병원')redirect('/hospitals/hyemin');
 return <HospitalApp hospital={hospital}/>;
}
