import {useEffect,useState} from 'react';
export function usePages(list,key=''){
  const [page,setPage]=useState(1);
  useEffect(()=>setPage(1),[key]);
  const pages=Math.max(1,Math.ceil(list.length/10)),current=Math.min(page,pages);
  return {rows:list.slice((current-1)*10,current*10),page:current,pages,setPage};
}
export default function Pager({page,pages,setPage}){
  return <div className="pager"><button disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button><span>Page {page} of {pages}</span><button disabled={page>=pages} onClick={()=>setPage(page+1)}>Next</button></div>;
}
