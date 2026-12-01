/* Uses an existing authenticated Supabase JS client supplied by the host app.
 * No keys, session tokens or participant data are bundled in this file.
 */
(function(root){
class ToolkitSupabaseAdapter{
 constructor(client){this.db=client;this.user=null;}
 async identity(){const {data,error}=await this.db.auth.getUser();if(error||!data?.user)throw Error('Sign in through the existing authorised app.');if(this.user&&this.user.id!==data.user.id)throw Error('Account changed. Close and reopen participant records.');this.user=data.user;return this.user;}
 async participants(){await this.identity();const {data,error}=await this.db.from('toolkit_access').select('participant_id,participants(id,display_name)').eq('user_id',this.user.id).eq('can_record',true);if(error)throw Error('Toolkit access is not available.');return (data||[]).map(x=>x.participants).filter(Boolean);}
 async load(participant){await this.identity();const a=await this.db.from('toolkit_assignments').select('*').eq('participant_id',participant);if(a.error)throw Error('Assignments could not be read.');const rows=[];let from=0;for(;;){const r=await this.db.from('toolkit_attempts').select('*').eq('participant_id',participant).order('created_at').order('id').range(from,from+499);if(r.error)throw Error('Responses could not be read.');rows.push(...r.data);if(r.data.length<500)break;from+=500;}return {assignments:a.data,attempts:rows.map(x=>({...x,synthetic:false}))};}
 async assign(row){await this.identity();const r=await this.db.from('toolkit_assignments').insert({...row,created_by:this.user.id}).select().single();if(r.error)throw Error('Assignment was rejected or not confirmed.');return r.data;}
 async saveAttempt(row){await this.identity();const payload={id:row.id,participant_id:row.participant_id,assignment_id:row.assignment_id,payload:row.payload,created_by:this.user.id};const r=await this.db.from('toolkit_attempts').insert(payload).select().single();if(r.error&&r.error.code!=='23505')throw Error('Save was rejected or interrupted. Retry the same response.');const check=await this.db.from('toolkit_attempts').select('*').eq('id',row.id).single();if(check.error||!check.data)throw Error('Read-back was not confirmed. Retry the same response.');const d=check.data;if(d.participant_id!==row.participant_id||d.assignment_id!==row.assignment_id||d.created_by!==this.user.id||canonical(d.payload)!==canonical(row.payload))throw Error('Saved response differs; do not overwrite.');return {...d,synthetic:false};}
}
function canonical(v){if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';return JSON.stringify(v)}
root.ToolkitSupabaseAdapter=ToolkitSupabaseAdapter;if(typeof module!=='undefined')module.exports={ToolkitSupabaseAdapter};
})(typeof window==='undefined'?globalThis:window);
