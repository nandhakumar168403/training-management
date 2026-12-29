import {useEffect,useState} from 'react';
import api from '../../services/api';
export default function Monthly(){
  const [month,setMonth]=useState(()=>new Date().toLocaleDateString('en-CA').slice(0,7));
  const [search,setSearch]=useState('');
  const [page,setPage]=useState(1);
  const [data,setData]=useState({students:[],pages:1,total:0});
  const [note,setNote]=useState('Loading…');
  useEffect(()=>{let on=true;setNote('Loading…');api.get('/admin/monthly',{params:{month,search,page}}).then(r=>{if(on){setData(r.data);setNote(r.data.total?'':'No students found.')}}).catch(()=>on&&setNote('Could not load the report. Refresh to try again.'));return()=>{on=false}},[month,search,page]);
  const count=(s,x)=>s.records.filter(a=>a.status===x).length;
  return <div><div className="content-heading"><div><h1>Monthly report</h1><p>{data.total} students</p></div></div>
    <div className="month-tools"><input type="month" value={month} onChange={e=>{setMonth(e.target.value);setPage(1)}}/><input placeholder="Search name, email or mobile" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></div>
    {note&&<p>{note}</p>}
    <div className="panel table-wrap"><table><thead><tr>{['Student','Course / Trainer','Days','Present','Absent','Waiting','%'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>
      {data.students.map(s=>{const p=count(s,'present'),a=count(s,'absent');return <tr key={s._id}>
        <td><b>{s.name}</b><small>{s.email}</small><small>{s.phoneNumber} · {s.location}</small></td>
        <td>{s.courseId?.name}<small>{s.trainerId?.name||'Not assigned'}</small></td>
        <td><div className="daydots">{s.records.map(r=><i key={r._id} className={`day ${r.status}`} title={`${r.status}: ${r.topicsCovered}`}>{Number(r.attendanceDate.slice(8,10))}</i>)}</div></td>
        <td>{p}</td><td>{a}</td><td>{count(s,'pending')}</td><td>{p+a?Math.round(100*p/(p+a))+'%':'–'}</td></tr>})}
    </tbody></table></div>
    <div className="pager"><button disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button><span>Page {page} of {data.pages}</span><button disabled={page>=data.pages} onClick={()=>setPage(page+1)}>Next</button></div></div>
}
