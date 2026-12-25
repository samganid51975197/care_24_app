"use client";
import CareDepositGuide from './care-deposit-guide';
import {useState, type PointerEvent} from 'react';
import {Button} from '@/components/ui/button';
import {readContractFields,writeContractFields} from '../lib/request-contract-fields.mjs';
import styles from './request-contract-editor.module.css';

const blankTerms=[
 '통합돌봄인력 서비스 의뢰계약서 · 작성용 서식',
 '간병24(이하 회사)와 돌봄서비스 의뢰자는 다음 조건으로 계약을 작성합니다.',
 '',
 '1. 계약 기간: ______년 __월 __일 __시부터. 환자 상황과 당사자 합의에 따라 변경할 수 있습니다.',
 '2. 돌봄서비스 내용: 병원 개인돌봄서비스 및 합의한 범위',
 '3. 돌봄서비스 장소: 병원·주소·병동을 당사자가 확인해 기재합니다.',
 '4. 돌봄서비스 제공 체계: ______시간',
 '5. 서비스일·휴일: 주 __일 / 휴일 조건 ____________________',
 '',
 '제4조(주휴일 및 기타 휴일)',
 '1. 4주 평균 1주 소정근로시간이 15시간 이상이고 1주 소정근로일을 개근한 경우 주휴일은 관계 법령에 따라 보장합니다.',
 '2. 주휴일은 일요일을 원칙으로 하며, 교대근무 등으로 특정이 어려우면 근무표에 사전 명시합니다.',
 '3. 주휴일 임금은 통상적인 1일 소정근로시간을 기준으로 관계 법령에 따라 산정합니다.',
 '4. 4주 평균 1주 소정근로시간이 15시간 미만인 경우 근로기준법 제18조제3항에 따릅니다.',
 '5. 관공서 공휴일·대체공휴일 및 휴일대체는 관계 법령과 적법한 서면합의에 따릅니다.',
 '',
 '6. 돌봄서비스 의뢰비: ______원 / ______ 기준. 합의한 의뢰 수수료 포함 여부와 조정 조건을 기재합니다.',
 '7. 의뢰비 지급일: ______. 7일 미만 이용 시 24시간을 1일로 계산하는 등 합의한 산정 기준을 기재합니다.',
 '8. 지급방법: □ 계좌이체  □ 카드결제  □ 현금  □ 기타 ______ (입금계좌는 별도 안전한 안내를 확인)',
 '9. 사고 처리: 회사의 책임 범위와 보험 약관에 따른 처리 기준을 당사자가 확인합니다.',
 '10. 특이사항·환자별 돌봄 주의사항: 담당 의료진의 환자별 지침을 우선하며, 교육받지 않은 의료행위는 하지 않습니다. 응급 상황은 즉시 의료진 또는 119에 알립니다.',
 '11. 통합돌봄서비스 의뢰 수수료: 의뢰비 포함 여부와 수수료율을 별도로 확인해 기재합니다.',
 '',
 '사업주(회사): 간병24 / 주소·연락처: 별도 확인',
 '의뢰자(환자·보호자): 성명·연락처를 당사자가 확인해 기재',
 '계약일: ______년 __월 __일',
].join('\n');
const lungCancerTerms=[
 '10-1. 폐암 환자 간병 시 주의사항',
 '① 환자별 활동 범위, 자세, 산소 사용, 흡입제·약 복용 및 처치 방법은 담당 의료진이 정한 계획을 확인하고 그대로 따릅니다. 간병인은 임의로 약이나 산소 유량을 변경하거나, 교육·지시 없이 흡인 등 의료행위를 하지 않습니다.',
 '② 기침·가래의 변화, 숨참, 흉통, 피 섞인 가래나 객혈이 새로 생기거나 심해지면 발생 시각과 상태를 살펴 즉시 간호사에게 알립니다. 증상을 진단하거나 임의로 약을 투여하지 않습니다.',
 '③ 갑자기 심하게 숨쉬기 어렵거나 입술·손톱이 파래짐, 의식 저하·실신, 심한 흉통, 피를 많이 토하는 등 응급 증상이 있으면 즉시 간호사와 의료진을 부르고 필요 시 119에 신고합니다.',
 '④ 환자별 산소·약물·활동·응급 연락 지침은 담당 의료진 또는 보호자가 확인하여 아래 특이사항에 구체적으로 기재합니다: ____________________',
].join('\n');

export default function RequestContractEditor({id,content,busy,onSubmit}:{id:number;content:string;busy:boolean;onSubmit:(action:string,body:{party:string;content:string})=>void}) {
 const [fields,setFields]=useState(()=>readContractFields(content));
 const [review,setReview]=useState(false);
 const [signature,setSignature]=useState(fields.patientSignature.includes('자필서명: ')?fields.patientSignature.split('자필서명: ').pop()||'':'');
 const [signerName,setSignerName]=useState(fields.patientSignature.split(' / 자필서명: ')[0]||'');
 const [drawing,setDrawing]=useState(false);
 const update=(name:keyof typeof fields,value:string)=>setFields(previous=>({...previous,[name]:value}));
 const point=(event:PointerEvent<SVGSVGElement>)=>{
  const bounds=event.currentTarget.getBoundingClientRect();
  const x=Math.max(0,Math.min(560,((event.clientX-bounds.left)/bounds.width)*560));
  const y=Math.max(0,Math.min(130,((event.clientY-bounds.top)/bounds.height)*130));
  setSignature(previous=>{const next=`${previous}${previous?' L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`;return next.length<=2500?next:previous});
 };
 return <form className="request-contract-editor" onSubmit={e=>{
  e.preventDefault();
  const action=(e.nativeEvent as SubmitEvent).submitter?.getAttribute('value')||'save_contract';
  if(action==='send_contract'&&!signature){setReview(false);return;}
  onSubmit(action,{party:'patient',content:writeContractFields({...fields,patientSignature:signature?`${signerName} / 자필서명: ${signature}`:fields.patientSignature})});
 }}>
  <header className={styles.paperHead}><img src="/ganbyeong24-logo-cropped.webp" alt="간병24 로고"/><div><span>CARE24 · 통합돌봄</span><h3>통합돌봄인력 의뢰계약서</h3><p>의뢰번호 {id} · 계약 당사자가 내용을 확인하고 서명해 주세요.</p></div></header>
  <section className="contract-instructions"><b>작성 순서</b><span>내용 기재 → 서명 → 저장 → 협회(간병24) 보내기 → 완료 확인</span><small>보내기는 협회 검토 요청입니다. 양측 서명과 계약 체결이 자동으로 완료되지는 않습니다.</small></section>
  <h4>계약 내용</h4>
  <details className="contract-template"><summary>표준 계약 조항 빈 서식 불러오기</summary><p>현재 작성 내용에 서식을 추가합니다. 합의한 내용과 관계 법령을 확인해 수정하세요.</p><Button type="button" variant="outline" onClick={()=>update('body',fields.body?`${fields.body}\n\n${blankTerms}`:blankTerms)}>표준 조항 추가</Button></details>
  <details className="contract-template"><summary>폐암 환자 간병 시 주의사항 넣기</summary><p>환자별 계획과 응급 연락 방법은 담당 의료진에게 확인해 빈칸에 기재하세요.</p><Button type="button" variant="outline" disabled={fields.body.includes('10-1. 폐암 환자 간병 시 주의사항')} onClick={()=>update('body',fields.body?`${fields.body}\n\n${lungCancerTerms}`:lungCancerTerms)}>{fields.body.includes('10-1. 폐암 환자 간병 시 주의사항')?'폐암 주의사항 조항 추가됨':'폐암 주의사항 조항 추가'}</Button></details>
  <div className="request-contract-fee">
   <label>간병비 (원)<input name="fee" type="number" min="0" step="1" required value={fields.fee} onChange={e=>update('fee',e.target.value)} placeholder="합의한 금액을 입력"/></label>
   <label>간병비 지급 기준<input name="period" value="24시간" readOnly/></label>
  </div>
  <label>계약서 본문<textarea name="content" required maxLength={8500} rows={18} value={fields.body} onChange={e=>update('body',e.target.value)} placeholder={'계약기간, 서비스 내용·장소·시간, 휴일, 비용·지급방법, 사고 처리, 특이사항을 입력하세요.'}/></label>
  <CareDepositGuide/>
  <label>계약일<input name="contractDate" type="date" required value={fields.date} onChange={e=>update('date',e.target.value)}/></label>
  <section className="contract-signature-box" aria-label="환자 또는 보호자 자필 서명"><h4>환자·보호자 자필 서명</h4><p>서명란에 손가락이나 마우스로 서명해 주세요.</p><svg className={styles.signaturePad} viewBox="0 0 560 130" role="img" aria-label="자필 서명 입력 영역" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setDrawing(true);point(e)}} onPointerMove={e=>{if(drawing)point(e)}} onPointerUp={()=>setDrawing(false)} onPointerCancel={()=>setDrawing(false)}><path d={signature} fill="none" stroke="#173f36" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><text x="16" y="112" fill="#8a9691" fontSize="13">여기에 서명</text></svg><div className="contract-signature-actions"><label>서명자 성명<input value={signerName} maxLength={100} placeholder="환자 또는 보호자 성명" onChange={e=>setSignerName(e.target.value)}/></label><Button type="button" variant="outline" onClick={()=>setSignature('')}>서명 지우기</Button></div>{!signature&&<small className="contract-signature-hint">보내기 전에 자필 서명을 입력해 주세요.</small>}</section>
  <label>협회(간병24) 담당자 서명 기록<input name="associationSignature" value={fields.associationSignature} maxLength={200} placeholder="협회 확인 후 담당자가 기재" onChange={e=>update('associationSignature',e.target.value)}/></label>
  <p className="document-action-order">저장 → 보내기 → 확인</p><div className="workflow-actions"><Button type="submit" value="save_contract" disabled={busy}>작성 저장</Button><Button type="submit" value="send_contract" disabled={busy||!signature||!signerName.trim()}>협회(간병24) 보내기</Button><Button type="button" variant="outline" disabled={busy} aria-expanded={review} onClick={()=>setReview(!review)}>{review?'작성 내용 확인 닫기':'작성 내용 확인'}</Button></div>
  {review&&<section className="request-contract-review" aria-label="작성한 계약서 확인"><h4>작성한 계약서 확인</h4><p role="status">아래 내용을 확인해 주세요. 아직 저장하거나 보내지 않았습니다.</p><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{writeContractFields({...fields,patientSignature:signature?`${signerName} / 자필서명: ${signature}`:fields.patientSignature})}</pre></section>}
 </form>;
}

