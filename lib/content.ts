export const disclosures = [
  {slug:'mcp-shell-server',id:'CVE-2026-85735',title:'mcp-shell-server: Git command allowlist bypass',product:'mcp-shell-server',description:'Unchecked Git configuration options allow command execution with the MCP server’s permissions.',severity:'High',score:null,date:'July 18, 2026',isoDate:'2026-07-18',tags:['Command injection','MCP security'],patched:'1.1.2',source:'https://github.com/tumf/mcp-shell-server/security/advisories/GHSA-56qh-7rgp-wfgr'},
  {slug:'aperisolve',id:'CVE-2026-77336',title:'AperiSolve: PNG repair denial of service',product:'AperiSolve',description:'Unbounded PNG repair processing allows unauthenticated uploads to occupy analysis workers.',severity:'Moderate',score:'5.3',date:'July 11, 2026',isoDate:'2026-07-11',tags:['Denial of service','File processing'],patched:'3.4.2',source:'https://github.com/Zeecka/AperiSolve/security/advisories/GHSA-f7j8-f987-jw98'},
] as const;

export const posts = [
  {slug:'go-brr',title:'Go Brr: JSON/XML authentication bypass',description:'Analysis of inconsistent request parsing and an exposed admin field in Flask and Go.',category:'Web security',event:'BlackHat MEA 2025',color:'violet',readTime:'3 min read',symbol:'{ } → < >',source:'https://github.com/president-xd/Writeups/tree/main/BlackHatMEA/2025/Qualification/Web/Go_Brr'},
  {slug:'the-last-dance',title:'The Last Dance: ChaCha20 nonce reuse',description:'Recovery of a reused keystream using known plaintext and XOR.',category:'Cryptography',event:'Hack The Box',color:'blue',readTime:'3 min read',symbol:'C ⊕ P = K',source:'https://github.com/president-xd/Writeups/tree/main/HTB/Challenges/Crypto/the-last-dance'},
  {slug:'protein-cookies',title:'Protein Cookies: SHA-512 length extension',description:'Session cookie forgery through a secret-prefix hash and duplicate parameter handling.',category:'Web & crypto',event:'Hack The Box',color:'mint',readTime:'4 min read',symbol:'H(s ∥ m)',source:'https://github.com/president-xd/Writeups/tree/main/HTB/Challenges/Crypto/protein_cookies'},
] as const;

export const projects = [
  {name:'Revula',category:'Reverse engineering',description:'MCP server for binary analysis and reverse engineering, with support for Android application analysis.',tags:['Python','MCP','Binary analysis'],repo:'revula'},
  {name:'Venom',category:'Penetration testing',description:'A context-aware agent for business logic penetration testing.',tags:['Python','AI agents','Business logic'],repo:'venom'},
  {name:'Raptor',category:'Security automation',description:'Security investigation platform that analyzes telemetry, maps attacker activity, and generates forensic reports.',tags:['Python','FastAPI','React'],repo:'raptor'},
  {name:'Cryptix',category:'Cryptography',description:'A Python library for cipher decryption and decoding common data formats.',tags:['Python','Ciphers','Decryption'],repo:'Cryptix'},
] as const;
