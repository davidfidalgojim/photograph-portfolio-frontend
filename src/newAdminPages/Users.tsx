import StaffPicker from "../newComponents/StaffPicker";
import {useCallback,useState} from "react";
import {Link} from "react-router-dom";
import {apiFetch} from "../services/api";
import {Resource} from "../newComponents/Resource";
import {useAuth} from "../hooks/useAuth";

interface Role {id:string;name:string}
interface Account {id:string;name:string;surname:string;username:string;email:string;isActive:boolean;roles:Role[]}
const fields=[["name","Nombre"],["surname","Apellidos"],["username","Usuario"],["email","Correo electrónico"]] as const;
function ProfileFields({account}:{account?:Account}){
    return <>{fields.map(([key,label])=><label key={key}>{label}<input required name={key} type={key==="email"?"email":"text"} defaultValue={account?.[key]}/></label>)}</>;
}
export default function Users(){
    const {user}=useAuth();
    const [page,setPage]=useState(1);
    const [version,setVersion]=useState(0);
    const [busy,setBusy]=useState(false);
    const [message,setMessage]=useState("");
    const load=useCallback(async(signal:AbortSignal)=>{
        const [accounts,roles]=await Promise.all([apiFetch<{data:Account[];meta:{totalPages:number}}>("/users?page="+page,{signal}),apiFetch<Role[]>("/roles",{signal})]);
        return {...accounts,roles};
    },[page]);
    async function save(path:string,method:string,body?:object){
        setBusy(true);setMessage("");
        try{await apiFetch(path,{method,body:body?JSON.stringify(body):undefined});setMessage("Cambios guardados.");setVersion(v=>v+1);}
        catch(error){setMessage(error instanceof Error?error.message:"Error al guardar.");}
        finally{setBusy(false);}
    }
    return <main className="jf-site"><div className="jf-content jf-settings"><Link to="/admin">Administración</Link><h1>Usuarios</h1>
        <p role="status">{message}</p><Resource key={page+":"+version} load={load}>{({data,meta,roles})=><>
        <details><summary>Crear usuario</summary><form onSubmit={e=>{e.preventDefault();void save("/users/creator","POST",Object.fromEntries(new FormData(e.currentTarget)));}}>
        <fieldset disabled={busy}><ProfileFields/><div>Rol<StaffPicker label="Elegir rol" name="roleName" defaultValue="participant" options={Array.from(new Set(["participant",...roles.map(r=>r.name)])).map(name=>({label:name,value:name}))}/></div><button type="submit">Crear y enviar invitación</button></fieldset></form></details>
        {data.map(account=><details key={account.id}><summary>{account.username} · {account.isActive?"Activo":"Inactivo"}</summary>
        <form onSubmit={e=>{e.preventDefault();void save("/users/"+account.id+"/profile","PATCH",Object.fromEntries(new FormData(e.currentTarget)));}}>
        <fieldset disabled={busy}><ProfileFields account={account}/><button type="submit">Guardar perfil</button></fieldset></form>
        <form onSubmit={e=>{e.preventDefault();const roleIds=new FormData(e.currentTarget).getAll("role");if(confirm("¿Cambiar los permisos de esta cuenta?"))void save("/users/"+account.id+"/roles","PATCH",{roleIds});}}>
        <fieldset disabled={busy || account.id===user?.id}><legend>Roles</legend>{roles.map(role=><label key={role.id}><input type="checkbox" name="role" value={role.id} defaultChecked={account.roles.some(r=>r.id===role.id)}/>{role.name}</label>)}<button type="submit">Guardar permisos</button></fieldset></form>
        <div className="jf-tools"><button disabled={busy || account.id===user?.id} onClick={()=>{if(confirm("¿Cambiar el estado de esta cuenta?"))void save("/users/"+account.id+"/toggle-active","PATCH");}}>{account.isActive?"Desactivar":"Activar"}</button>
        <button disabled={busy} onClick={()=>{if(confirm("¿Enviar un enlace para restablecer la contraseña?"))void save("/users/"+account.id+"/reset-password","PATCH");}}>Restablecer contraseña</button></div></details>)}
        <div className="jf-tools"><button disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Anterior</button><span>Página {page}</span><button disabled={page>=meta.totalPages} onClick={()=>setPage(p=>p+1)}>Siguiente</button></div>
        </>}</Resource></div></main>;
}
