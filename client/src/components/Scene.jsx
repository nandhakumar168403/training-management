export default function Scene(){
  return <><div className="lamp" aria-hidden="true"/><div className="floaters" aria-hidden="true">{['Java','MERN','Python','Testing'].map(t=><span key={t}>{t}</span>)}</div></>;
}
