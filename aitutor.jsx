import React,{useState}from'react';
import{apifetch}from'./auth';

export default function AiTutor({lessonId}){
    const[q,setQ]=useState('');
    const[ans,setans]=useState('');
    async function ask(){
        const res=await apiFetch('/ai/tutor',{
            method:'POST',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({lesson_id:lessonId,question:q})
        });
        setans(res.answer||JSON.stringify(res));
    }
    return(
        <div style={{borderTop:'1px solid#eee',marginTop:'1rem',paddingTop:'1rem'}}>
            <h4>AI Tutor</h4>
            <textarea value={q}onChange={e=>setQ(e.target.value)}rows={3}style={{width:'100%'}}/>
                <button onClick={ask}>Ask</button>
                {ans&&<div className='ai-answer'><strong>Answer:</strong><div>{ans}</div></div>}
        </div>
    );
}