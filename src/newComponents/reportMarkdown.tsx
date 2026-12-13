import {Fragment} from "react";

const formats = {
    "**": "strong",
    "__": "u",
    "~~": "s",
    "==": "mark",
    "`": "code",
    "*": "em",
} as const;

export function renderInlineMarkdown(value:string){
    return value.split(/(\*\*[^\n]+?\*\*|__[^\n]+?__|~~[^\n]+?~~|==[^\n]+?==|`[^`\n]+`|\*[^*\n]+?\*)/g)
        .map((part,index)=>{
            if(index % 2===0)return part;
            const delimiter=(part[0]==="`" || (part[0]==="*" && part[1]!=="*") ? part[0] : part.slice(0,2)) as keyof typeof formats;
            const Tag=formats[delimiter];
            return <Tag key={index}>{part.slice(delimiter.length,-delimiter.length)}</Tag>;
        });
}

export function renderDescription(value:string){
    return value.split(/\r?\n(?:[ \t]*\r?\n)+/).filter(paragraph=>paragraph.trim()).map((paragraph,index)=>
        <p key={index}>{paragraph.split(/\r?\n/).map((line,lineIndex)=>
            <Fragment key={lineIndex}>{lineIndex>0 && <br/>}{renderInlineMarkdown(line)}</Fragment>)}</p>);
}
