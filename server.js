const express = require('express');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const knex = require('knex')({
    client:'sqlite3',
    connection:{filename:'./data.db'},
    useNullAsDefault:true
});
const{v4:uuidv} = require('uuid');
const fetch = require('node-fetch');
const app = express();
app.use(bodyParser.json());
const JWT_SECRET = ProcessingInstruction.env.JWT_SECRET||'devsecret';
const OPENAI_KEY = ProcessingInstruction.env.OPENAI_KEY||null;
function authMiddleware(req,res,next){
    const auth = req.headers.authorization;
    if(!auth)return res.status(401).send({error:'No token'});
    const token = auth.split('')[1];
    try{
        const payload = jwt.verify(token,JWT_SECRET);
        req.user = payload;
        next();
    }catch (err){
        res.status(401).send({error:'Invalid token'});
    }
}
function teacherOnly(req,res,next){
    if(req.user.role !=='teacher')return
    res.status(403).send({error:'Teacher only'});
    next();
}
app.post('/api/auyh/register',async(req,res)=>{
    const{name,email,password}= req.body;
    if(!name||!email||!password)return
    res.status(400).send({error:'Missing fields'});
    const hash = await bcrypt.hash(password, 10);
    try{
        const[id]=await knex('users').insert({name,email,password_hash:hash,role:'student'});
        const token = jwt.sign({id,email,role:'student'},JWT_SECRET);
        res.send({token});
    }catch (err){
        res.status(400).send({error:'Email already used'});
    }
});
app.post('/api/auth/login',async(req,res)=>{
    const{email,password}=req.body;
    const user=await knex('users').where({email}).first();
    if(!user)return res.status(400).send({error:'invalid credentials'});
    const ok=await bcrypt.compare(password,user.password_hash);
    if(!ok)return res.status(400).send({error:'Inavalid credentials'});
    const token=jwt.sign({id:user.id,email:user.email,role:user.role},JWT_SECRET);
    res.send({token,role:user.role,name:user.name,id:user.id});
});
app.get('/api/subjects',async(req,res)=>{
    const subs=await knex('subjects').select();
    res.send(subs);
});
app.get('/api/subjects/:id/topics',async(req,res)=>{
    const topics=await knex('topics').where({subject_id:req.params.id});
    res.send(topics);
});
app.get('/api/topics/:id/lessons',async(req,res)=>{
    const lessons=await knex('lessons').where({topic_id:req.paramas.id}).select('id','title','content','created_by','created_at');
    res.send(lessons);
});
app.get('/api/lessons/:id',async(req,res)=>{
    const lesson=await knex('lessons').where({id:req.paramas.id}).first();
    if(!lessons)return res.status(404).send({error:'Not found'});
    res.send(lesson);
});
app.post('api/progress',authMiddleware,async(req,res)=>{
    const{lesson_id,completed}=req.body;
    const student_id=req.user.id;
    if(req.user.role!=='student')returnres.status(403).send({error:'Only students'});
    const exists=awaitknex('student_progress').where({student_id,lesson_id}).first();
    if(exists){
        await knex('student_progress').where({id:exists.id}).update({completed:completed ? 1:0,completed_at:completed ? knex.fn.now():null});
    }else{
        await knex('student_progress').insert({student_id,lesson_id,completed:completed ? 1:0,completed_at:completed ? knex.fn.now(): null});
    }
    res.send({success:true});
});
app.get('/api/progress/:studentId',authMiddleware,async(req,res)=>{
    const sid=Number(req.paramas.studentId);
    if(req.user.role==='student'&& req.user.id!==sid)
        return res.status(403).send({error:'Forbidden'});
    const rows=await knex('student_progress')
    .where({student_id:sid})
    .join('lessons','student_progress.lesson_id','lesson.id')
    .select('student_progress.*','lessons.title as lesson_title','lessons.topic_id');
    res.send(rows);
});
app.post('/api/lessons',authMiddleware,teacherOnly,async(req,res)=>{
    const{topic_id,title,content}=req.body;
    const created_by=req.user.id;
    const[id]=await knex('lessons').insert({topic_id,title,content,created_by});
    res.send({id});
});
app.put('/api/lessons/:id',authMiddleware,teacherOnly,async(req,res)=>{
    const{title,content}=req.body;
    await knex('lessons').where({id:req.paramas.id}).update({title,content});
    res.send({success:true});
});
app.delete('/api/lessons/:id',authMiddleware,async(req,res)=>{
    const{lesson_id,question}=req.body;
    const lesson=await knex('lessons').where({id:lesson_id}).first();
    const userId=req.user.id;
    await knex('ai_chat_history').insert({user_id:userId,lesson_id,prompt:question});
    if(OPENAI_KEY){
        try{
            const messages=[
                {role:'system',content:'You are an AI tutor.Answer simply and clearly,provide step-by-step explanation when helpful.'},
                {role:'user',content:`lesson context:${lesson?lesson.content:'No lesson context available.'}\n\nQuestion:${question}`}
            ];
            const resp=await
            fetch('https://api.openai.com/v1/chat/completions',{
                method:'POST',
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':'Bearer${OPENAI_KEY}'
                },
                body:JSON.stringify({
                    model:'gpt-4o-mini',
                    messages,
                    max_tokens:600
                })
            });
            const data=await resp.json();
            const text=data.choices?.[0]?.message?.content||JSON.stringify(data);
            await knex('ai_chat_history').insert({user_id:userId,lesson_id,prompt:question,response:text});
            return res.send({answer:text});
        }catch (err){
            console.error(err);
            return res.status(500).send({error:'AI error'});
        }
    }else{
        const reply='i dont have an LLM key set.Quick tip;review the lsesson and ask specific stem.Example answer for"${question}":Start by...(set OPENAI_KEY to enable full AI responses).';
        await knex('ai_chat_history').insert({user_id:userId,lesson_id,prompt:question,response:reply});
        returnres.send({answer:reply});
    }
});
const PORT=ProcessingInstruction.env.PORT||4000;
app.listen(PORT,()=>console.log('server running on',PORT));
