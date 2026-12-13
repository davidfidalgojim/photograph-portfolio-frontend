import {useState} from "react";
import {ArrowDown,ArrowUp,GripVertical,Save} from "lucide-react";
import {AdminButton} from "../components/Button/AdminButton";
import type {ICategory} from "../services/categories/ICategory.interfaces";
import {imageUrl} from "../newServices/editorial";
import {updateCategoryOrder} from "../newServices/admin";

export default function CategoryOrder({categories}:{categories:ICategory[]}){
    const [saved,setSaved]=useState(categories);
    const [ordered,setOrdered]=useState(categories);
    const [dragged,setDragged]=useState<number|null>(null);
    const [target,setTarget]=useState<number|null>(null);
    const [busy,setBusy]=useState(false);
    const [message,setMessage]=useState("");
    const dirty=ordered.some((category,index)=>category.id!==saved[index]?.id);

    function move(id:number,index:number){
        if(index<0 || index>=ordered.length)return;
        const from=ordered.findIndex(category=>category.id===id);
        if(from<0 || from===index)return;
        const next=[...ordered];
        const [category]=next.splice(from,1);
        next.splice(index,0,category);
        setOrdered(next);
        setMessage(category.name_esp+" en la posición "+(index+1)+".");
    }

    async function save(){
        setBusy(true);
        try{
            await updateCategoryOrder(ordered.map(category=>category.id));
            setSaved(ordered);
            setMessage("Orden guardado.");
        }catch(error){
            setMessage(error instanceof Error && error.message!=="GENERIC_ERROR" ? error.message : "No se pudo guardar el orden.");
        }finally{setBusy(false);}
    }

    return <section aria-label="Reordenar categorías">
        <p>Arrastra las categorías o usa las flechas. Guarda el orden para aplicarlo a la web.</p>
        <ol className="staff-category-sort">
            {ordered.map((category,index)=><li key={category.id}
                data-dragged={dragged===category.id} data-drop={target===category.id && target!==dragged}
                onDragOver={event=>{if(dragged!==null){event.preventDefault();setTarget(category.id);}}}
                onDrop={event=>{
                    if(dragged===null)return;
                    event.preventDefault();
                    move(dragged,index);
                    setDragged(null);
                    setTarget(null);
                }}>
                <span className="staff-category-grip" draggable={!busy}
                    onDragStart={event=>{
                        event.dataTransfer.effectAllowed="move";
                        event.dataTransfer.setData("text/plain",String(category.id));
                        if(event.currentTarget.parentElement)event.dataTransfer.setDragImage(event.currentTarget.parentElement,22,22);
                        setDragged(category.id);
                    }}
                    onDragEnd={()=>{setDragged(null);setTarget(null);}} aria-hidden="true"><GripVertical size={20}/></span>
                {category.coverImageUrl && <img alt="" src={imageUrl(category.coverImageUrl,160)}/>}
                <strong>{category.name_esp}</strong>
                <AdminButton icon={ArrowUp} size="sm" variant="secondary" aria-label={"Subir "+category.name_esp} disabled={busy || index===0}
                    onClick={()=>move(category.id,index-1)}/>
                <AdminButton icon={ArrowDown} size="sm" variant="secondary" aria-label={"Bajar "+category.name_esp} disabled={busy || index===ordered.length-1}
                    onClick={()=>move(category.id,index+1)}/>
            </li>)}
        </ol>
        <div className="staff-action-row">
            <AdminButton icon={Save} onClick={()=>void save()} loading={busy} disabled={!dirty}>Guardar orden</AdminButton>
            <AdminButton variant="secondary" disabled={busy || !dirty} onClick={()=>{setOrdered(saved);setMessage("Cambios descartados.");}}>Descartar cambios</AdminButton>
            <span role="status">{message}</span>
        </div>
    </section>;
}
