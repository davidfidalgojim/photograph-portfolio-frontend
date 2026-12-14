import {useCallback,useState} from "react";
import {Link,useParams} from "react-router-dom";
import {Resource} from "../components/Resource";
import {editPhoto,detachPhoto,eventPhotos} from "../services/site/gallery";
import {imageUrl} from "../services/site/editorial";
export default function PhotoManager() {
    const {id=""}=useParams();
    const [selected,setSelected]=useState<number[]>([]);
    const [version,setVersion]=useState(0);
    const [busy,setBusy]=useState(false);
    const [message,setMessage]=useState("");
    const load=useCallback((signal:AbortSignal)=>eventPhotos(id,signal),[id]);
    async function run(action:()=>Promise<unknown>) {
        setBusy(true);setMessage("");
        try {await action();setMessage("Cambios guardados.");}
        catch {setMessage("No se pudo completar la operación. Revisa las fotografías restantes.");}
        finally {setBusy(false);setSelected([]);setVersion(v=>v+1);}
    }
    return <main className="jf-site"><div className="jf-content"><Link to="/admin">Administración</Link><h1>Fotografías del reportaje</h1>
        <Link to={"/admin/events/"+id+"/edit"}>Subir fotografías y elegir portada</Link>
        <p role="status">{message}</p><button disabled={busy || !selected.length} onClick={()=>{if(confirm("¿Retirar las fotografías seleccionadas de la galería? Los originales se conservan."))void run(async()=>{for(const photo of selected)await detachPhoto(id,photo);});}}>Retirar selección ({selected.length})</button>
        <Resource key={version} load={load}>{items=><div className="jf-cards">{!items.length && <p>No hay fotografías asociadas.</p>}{items.map(p=><form key={p.id} onSubmit={e=>{e.preventDefault();const fields=new FormData(e.currentTarget);void run(()=>editPhoto(id,p.id,String(fields.get("alt")),Number(fields.get("order")),fields.get("featured")==="" ? null : Number(fields.get("featured"))));}}>
            <img src={imageUrl(p.secure_url,480)} loading="lazy" alt={p.alt_esp||"Fotografía "+p.id}/>
            <fieldset disabled={busy}><label><input type="checkbox" checked={selected.includes(p.id)} onChange={v=>setSelected(v.target.checked?[...selected,p.id]:selected.filter(n=>n!==p.id))}/> Seleccionar</label>
            <label>Descripción<input name="alt" maxLength={255} defaultValue={p.alt_esp||""}/></label>
            <label>Posición<input type="number" min="0" required name="order" defaultValue={p.sort_order}/></label><label>Orden en destacados (vacío para retirar)<input type="number" min="0" name="featured" defaultValue={p.featured_order ?? ""}/></label><button type="submit">Guardar</button></fieldset>
        </form>)}</div>}</Resource></div></main>;
}