export function ContentCount({count,label,className=''}:{count:number;label:string;className?:string}){
  return <span className={`content-count ${className}`} aria-label={`${count} ${label}`}>{String(count).padStart(2,'0')}</span>;
}
