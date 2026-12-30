import {useEffect,useState} from 'react';
import api from '../../services/api';
import Pager from '../../components/Pager';
export default function PasswordResets(){
  const [search,setSearch]=useState(''),[page,setPage]=useState(1),[data,setData]=useState({items:[],total:0,page:1,pages:1}),[error,setError]=useState('');
  useEffect(()=>{let on=true;api.get('/admin/password-resets',{params:{search,page}}).then(r=>{if(on){setData(r.data);setError('')}}).catch(()=>on&&setError('Could not load the list.'));return()=>{on=false}},[search,page]);
  return <div><div className="content-heading"><div><h1>Password reset</h1><p>{data.total} password changes</p></div></div>
    <div className="month-tools"><input placeholder="Search by email" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></div>
    {error&&<div className="alert">{error}</div>}
    <div className="panel table-wrap"><table><thead><tr><th>Email</th><th>Student</th><th>Changed on</th></tr></thead><tbody>{data.items.map(i=><tr key={i._id}><td>{i.email}</td><td>{i.name}</td><td>{new Date(i.createdAt).toLocaleString('en-IN')}</td></tr>)}</tbody></table></div>
    <Pager page={data.page} pages={data.pages} setPage={setPage}/></div>;
}
