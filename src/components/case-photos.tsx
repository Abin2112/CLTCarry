import {exclusiveDrop,type DropCase} from '@/lib/exclusive-drop';

export const casePhotoUrl = (path:string, width:number) =>
  `https://res.cloudinary.com/tzf9epta/image/upload/f_auto,q_auto,w_${width}/${path}`;

export function CasePhotos({item,open=false,detail=false}:{item:DropCase;open?:boolean;detail?:boolean}) {
  return <span className="case-photos" data-open={open}>
    {item.photos.map((path,i)=><img key={path}
      alt={detail && i===Number(open) ? item.name + (open?' open':' closed') : ''}
      loading={detail?'eager':'lazy'} fetchPriority={i?'low':'auto'}
      src={casePhotoUrl(path,960)}
      srcSet={[480,768,960,1440].map(w=>casePhotoUrl(path,w)+' '+w+'w').join(', ')}
      sizes={detail?'(max-width: 800px) 100vw, 52vw':'(max-width: 900px) 95vw, 33vw'}
    />)}
  </span>;
}

export function CasePhoto({item,open=false,width=320}:{item:{id:string};open?:boolean;width?:number}) {
  const variant=exclusiveDrop.find(c=>c.id===item.id);
  if(!variant)return null;
  return <img className="case-photo" loading="lazy" alt={variant.name}
    src={casePhotoUrl(variant.photos[open?1:0],width)}/>;
}
