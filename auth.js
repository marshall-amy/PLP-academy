export function saveToken(token){localStorage.setItem('token',token);}
export function getToken(){return localStorage.getItem('token');}
export function logout(){localStorage.removeItem('token');localStorage.removeItem('role');}
export async function apiFetch(path,options={}){
    const token=getToken();
    const headers=options.headers||{};
    if(token)headers['Authorization']=`Bearer${token}`;
    const res = await fetch('/api'+ path,{...options,headers});
    if(res.status===401){logout();window.location='/login';}
    return res.json();
}