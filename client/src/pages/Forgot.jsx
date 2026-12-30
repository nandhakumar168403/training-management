import Scene from '../components/Scene';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import api from '../services/api';
export default function Forgot(){
  const [f,setF]=useState({email:'',code:'',password:''});
  const [step,setStep]=useState(1);
  const [msg,setMsg]=useState('');
  const field=(k,label,props)=><label>{label}<input value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} required {...props}/></label>;
  const submit=async e=>{e.preventDefault();setMsg('');try{const r=await api.post(step===1?'/auth/forgot':'/auth/reset',f);setMsg(r.data.message);setStep(step+1)}catch(x){setMsg(x.response?.data?.message||'Something went wrong. Try again.')}};
  return <div className="auth-page register"><Scene/><div className="auth-card"><h1>Reset your password</h1><p className="muted">{step===1?'We will email a code to you.':'Enter the code sent to your email. Check spam too.'}</p>
    {step<3&&<form onSubmit={submit}>{field('email','Email',{type:'email'})}{step===2&&<>{field('code','6-digit code',{inputMode:'numeric',maxLength:6})}{field('password','New password',{type:'password',minLength:6})}</>}<button className="primary">{step===1?'Email me a code':'Change password'}</button></form>}
    {msg&&<p className="success-box">{msg}</p>}
    {step===1&&<button className="secondary" onClick={()=>{setStep(2);setMsg('')}}>I already have a code</button>}
    <p className="auth-switch"><Link to="/login">Back to login</Link></p></div></div>}
