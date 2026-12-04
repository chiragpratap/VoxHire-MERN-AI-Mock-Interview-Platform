import { GoogleGenerativeAI } from '@google/generative-ai';

const clamp=n=>Math.max(0,Math.min(100,Math.round(Number(n)||0)));
function fallback(question,answer){
  const words=answer.trim().split(/\s+/).filter(Boolean);
  const score=words.length===0?0:clamp(Math.min(85,25+words.length*1.2));
  const strengths=[]; const improvements=[];
  if(words.length>=35) strengths.push('You provided a reasonably developed response.');
  if(/because|therefore|for example|such as|first|second/i.test(answer)) strengths.push('You used explanation or supporting structure.');
  if(words.length<25) improvements.push('Add more detail and explain your reasoning.');
  if(!/example|for instance|such as/i.test(answer)) improvements.push('Include a concrete example from a project or experience.');
  if(!/[.!?]$/.test(answer.trim())) improvements.push('Use clear, complete sentences and finish with a concise conclusion.');
  return {score,relevance:score,clarity:clamp(score+5),depth:clamp(score-5),strengths:strengths.length?strengths:['You attempted the question.'],improvements:improvements.length?improvements:['Add specific technical details and measurable outcomes.'],feedback:`This is an automated baseline assessment based on answer length and structure, not a semantic AI review. Revisit the question — “${question}” — and make sure your answer directly addresses it.`};
}

export async function evaluateAnswer(question,answer,role){
  if(!process.env.GEMINI_API_KEY) return fallback(question,answer);
  try{
    const genAI=new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model=genAI.getGenerativeModel({model:'gemini-1.5-flash',generationConfig:{responseMimeType:'application/json'}});
    const prompt=`You are a fair technical interview evaluator. Evaluate the candidate answer for a ${role} interview. Return only JSON with keys score, relevance, clarity, depth (0-100 integers), strengths (array of 2-3 concise strings), improvements (array of 2-3 actionable strings), feedback (2-4 sentences). Score substance and correctness, not accent, grammar perfection, or answer length alone. If the answer is empty, score 0.\nQuestion: ${question}\nCandidate answer: ${answer}`;
    const result=await model.generateContent(prompt);
    const parsed=JSON.parse(result.response.text());
    return {...parsed,score:clamp(parsed.score),relevance:clamp(parsed.relevance),clarity:clamp(parsed.clarity),depth:clamp(parsed.depth),strengths:Array.isArray(parsed.strengths)?parsed.strengths:[],improvements:Array.isArray(parsed.improvements)?parsed.improvements:[]};
  }catch(error){console.error('Gemini evaluation failed; using baseline:',error.message);return fallback(question,answer);}
}
