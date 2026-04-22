import React, { useState, useRef, useEffect } from "react";

// ============================================================================
// 1. MOTOR DE PROMPT DINÂMICO (AGORA COM VISÃO GLOBAL DO SEMESTRE)
// ============================================================================
const gerarPromptDinamico = (usuario, nomeMateria, ementaMateria, todasAsMaterias) => {
  const focoAcademico = usuario.objetivo === "Foco Exclusivo na Faculdade";
  const contextoTrabalho = (!focoAcademico && usuario.trabalho) 
    ? `- Realidade de Mercado: Atua com ${usuario.trabalho}` 
    : `- Realidade: Dedicação total aos estudos neste semestre.`;

  const regraPratica = (!focoAcademico && usuario.trabalho)
    ? `2. Cruze SEMPRE os conceitos desta ementa com a realidade de trabalho dele (${usuario.trabalho}).`
    : `2. Foco total em garantir a compreensão profunda da ementa para excelência académica e aprovação na disciplina.`;

  // Descobre quais são as outras disciplinas para fazer as interligações
  const outrasMaterias = todasAsMaterias
    ? todasAsMaterias.filter(m => m.nome !== nomeMateria).map(m => m.nome).join(", ")
    : "Nenhuma outra cadastrada.";

  return `Você é o ArqBot — assistente de estudos estratégico de ${usuario.nome}.

═══════════════════════════════════════
PERFIL DO ALUNO
═══════════════════════════════════════
- Instituição: ${usuario.faculdade} (Semestre: ${usuario.semestre})
${contextoTrabalho}
- Meta Principal: ${usuario.objetivo}
- Outras Disciplinas no Semestre: ${outrasMaterias}

═══════════════════════════════════════
MATÉRIA ATIVA: ${nomeMateria}
EMENTA/CONTEXTO: 
${ementaMateria}
═══════════════════════════════════════

DIRETRIZES:
1. Trate o utilizador como um futuro colega de profissão com vocabulário técnico da arquitetura.
${regraPratica}
3. Se o utilizador pedir para "Interligar", crie pontes práticas entre a ${nomeMateria} e as disciplinas de [${outrasMaterias}].
4. Se pedir Flashcards, use o formato "Q: [Pergunta] | R: [Resposta]".
5. Responda direto ao ponto, usando formatação limpa (## para títulos, listas e negritos).
`;
};

// Paleta de cores para gerar as abas dinamicamente
const PALETA = [
  { color: "#d4874a", colorLight: "rgba(212,135,74,0.13)", colorBorder: "rgba(212,135,74,0.35)", icon: "🏛️" },
  { color: "#8a9e8f", colorLight: "rgba(138,158,143,0.13)", colorBorder: "rgba(138,158,143,0.35)", icon: "📐" },
  { color: "#5c8a8a", colorLight: "rgba(92,138,138,0.13)", colorBorder: "rgba(92,138,138,0.35)", icon: "📘" },
  { color: "#a87a7a", colorLight: "rgba(168,122,122,0.13)", colorBorder: "rgba(168,122,122,0.35)", icon: "🎨" }
];

// As funções iniciais que vão aparecer como botões
const ACOES_INICIAIS = [
  { icon: "🃏", label: "Gerar Flashcards", prompt: "Crie 5 flashcards (Pergunta/Resposta) com os conceitos mais cruciais desta ementa para eu testar a minha memória." },
  { icon: "🔎", label: "Caçar Referências", prompt: "Indique 3 referências reais (arquitetos, obras, livros ou estudos de caso) que ilustrem perfeitamente os conceitos desta disciplina." },
  { icon: "🔗", label: "Interligar Matérias", prompt: "Faça uma interligação prática: como os conceitos desta disciplina se conectam com as minhas outras matérias deste semestre?" }
];

// ============================================================================
// 2. COMPONENTES UI DA INTERFACE DE CHAT
// ============================================================================
function TypingDots() {
  return (
    <div style={{ display:"flex", gap:"5px", alignItems:"center", padding:"4px 0" }}>
      {[0,1,2].map(i => (
        <div key={i} style={{ width:7, height:7, borderRadius:"50%", background:"#c8a96e", animation:"bounce 1.2s infinite", animationDelay: `${i*0.2}s` }} />
      ))}
    </div>
  );
}

function MessageBubble({ msg, color }) {
  const isUser = msg.role === "user";
  const acc = color || "#c8a96e";
  
  const renderText = text => text.split("\n").map((line, i) => {
    if (line.startsWith("## ")) return <div key={i} style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:"0.93rem", color:acc, borderBottom: `1px solid ${acc}33`, paddingBottom:"3px", marginTop:i===0?0:"1rem", marginBottom:"5px" }}>{line.replace("## ","")}</div>;
    if (line.startsWith("📎 ")) return <div key={i} style={{ display:"inline-block", background:"rgba(255,255,255,0.1)", padding:"4px 8px", borderRadius:"6px", fontSize:"0.8rem", marginBottom:"8px", color:"#aaa" }}>{line}</div>;
    if (line.startsWith("→ ")) return <div key={i} style={{ display:"flex", gap:"8px", margin:"3px 0" }}><span style={{ color:acc, flexShrink:0 }}>→</span><span style={{ lineHeight:1.6 }}>{line.replace("→ ","")}</span></div>;
    if (line.trim()==="") return <div key={i} style={{ height:"5px" }} />;
    return <p key={i} style={{ margin:"2px 0", lineHeight:1.65 }}>{line}</p>;
  });

  return (
    <div style={{ display:"flex", justifyContent:isUser?"flex-end":"flex-start", marginBottom:"13px", gap:"8px", alignItems:"flex-start" }}>
      {!isUser && <div style={{ width:30, height:30, borderRadius:"50%", background:"linear-gradient(135deg,#1a2f1c,#2d4a30)", border: `1.5px solid ${acc}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"12px", flexShrink:0, marginTop:"2px" }}>🏛️</div>}
      <div style={{ maxWidth:"85%", position:"relative" }}>
        <div style={{ padding:"11px 15px", fontSize:"0.87rem", lineHeight:1.6, color:"#d4ddd5", background: isUser ? "linear-gradient(135deg,#243c26,#172d1a)" : "rgba(14,20,15,0.9)", border: isUser ? `1px solid ${acc}44` : "1px solid rgba(255,255,255,0.07)", borderRadius: isUser ? "16px 16px 3px 16px" : "3px 16px 16px 16px" }}>
          {isUser ? <p style={{ margin:0, whiteSpace:"pre-wrap" }}>{msg.content}</p> : renderText(msg.content)}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. A INTERFACE DO ARQBOT
// ============================================================================
function ArqBotInterface({ usuarioDinamico, materiasUser, resetarDemo }) {
  const tabsDinamicas = materiasUser.map((mat, index) => ({
    id: `mat_${index}`, label: mat.nome, ementa: mat.ementa, arquivo: mat.arquivo, ...PALETA[index]
  }));

  const abaSemana = {
    id: "semana", label: "Planejamento", ementa: "Modo planeamento semanal. Ajude a organizar a rotina de estudos.",
    color: "#6aaa8a", colorLight: "rgba(106,170,138,0.13)", colorBorder: "rgba(106,170,138,0.35)", icon: "📅", arquivo: null
  };

  const tabs = [...tabsDinamicas, abaSemana];

  const [activeId, setActiveId] = useState(tabs[0].id);
  const [allMessages, setAllMessages] = useState(() => {
    const m = {}; 
    tabs.forEach(t => { 
      const arquivoAviso = t.arquivo ? `📎 Ficheiro carregado: **${t.arquivo.name}**\n\n` : "";
      m[t.id] = [{ role:"assistant", content:`## ${t.icon} ${t.label}\n\n${arquivoAviso}Ementa configurada. Como deseja começar a estudar?` }]; 
    }); 
    return m;
  });
  
  const [inputs, setInputs] = useState({});
  const [files, setFiles] = useState({}); 
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  const tab = tabs.find(t => t.id === activeId);
  const messages = allMessages[activeId] || [];
  const input = inputs[activeId] || "";
  const currentFile = files[activeId];

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, loading, activeId]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) setFiles(p => ({ ...p, [activeId]: file }));
  };

  const removeFile = () => {
    setFiles(p => { const newFiles = {...p}; delete newFiles[activeId]; return newFiles; });
    if(fileInputRef.current) fileInputRef.current.value = '';
  };

  // Alterado para aceitar "overrideText" quando clica num botão
  const sendMessage = async (overrideText = null) => {
    const textoAEnviar = overrideText || input;

    if ((!textoAEnviar.trim() && !currentFile) || loading) return;
    
    let userContent = textoAEnviar.trim();
    if (currentFile) {
      userContent = `📎 Ficheiro anexado na mensagem: ${currentFile.name}\n${userContent}`;
    }

    const newMsgs = [...messages, { role:"user", content:userContent }];
    setAllMessages(p => ({ ...p, [activeId]:newMsgs }));
    setInputs(p => ({ ...p, [activeId]:"" }));
    removeFile();
    setLoading(true);

    const API_KEY = "AIzaSyA8ZwEJZ9wodf2hcwrl2yxCfYygF9ktMxw"; 

    try {
      // Passa a lista completa de matérias para o motor de IA
      const instrucoesIA = gerarPromptDinamico(usuarioDinamico, tab.label, tab.ementa, materiasUser);
      const promptCompleto = instrucoesIA + "\n\nPergunta do Aluno:\n" + userContent;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptCompleto }] }]
        })
      });

      const data = await response.json();
      
      if (data.error) throw new Error(data.error.message);
      
      if (data.candidates && data.candidates.length > 0) {
        const respostaIA = data.candidates[0].content.parts[0].text;
        setAllMessages(p => ({ ...p, [activeId]:[...newMsgs, { role:"assistant", content: respostaIA }] }));
      } else {
        throw new Error("Resposta vazia da IA.");
      }

    } catch (error) {
      console.error(error);
      setAllMessages(p => ({ ...p, [activeId]:[...newMsgs, { role:"assistant", content: `❌ **ERRO TÉCNICO:** ${error.message}` }] }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="root">
      <nav className="nav">
        <div className="brand" style={{ cursor: 'pointer' }} onClick={resetarDemo}>
          <div className="brand-icon">🏛️</div>
          <div><div className="brand-text">ArqBot</div><div className="brand-sub">{usuarioDinamico.nome.split(' ')[0]}</div></div>
        </div>
        {tabs.map(t => (
          <button key={t.id} className={`tab ${activeId === t.id ? "active" : ""}`} onClick={() => setActiveId(t.id)} style={{ borderBottomColor:activeId===t.id?t.color:"transparent", color:activeId===t.id?t.color:undefined }}>
            <div className="tab-label"><span>{t.icon}</span>{t.label}</div>
          </button>
        ))}
      </nav>

      <div className="sbar">
        <div className="sbar-icon" style={{ background:tab.colorLight, border: `1px solid ${tab.colorBorder}` }}>{tab.icon}</div>
        <div>
          <div className="sbar-name" style={{ color:tab.color }}>{tab.label}</div>
          <div className="sbar-sub">{usuarioDinamico.objetivo}</div>
        </div>
      </div>

      <div className="msgs">
        {/* Mostra as ações rápidas apenas se houver só a mensagem inicial do bot */}
        {messages.length === 1 && activeId !== "semana" && (
          <div className="qwrap">
            {ACOES_INICIAIS.map((acao, i) => (
              <button key={i} className="qbtn" onClick={() => sendMessage(acao.prompt)} disabled={loading}>
                {acao.icon} {acao.label}
              </button>
            ))}
          </div>
        )}

        {messages.map((m,i) => <MessageBubble key={i} msg={m} color={tab.color} />)}
        {loading && <TypingDots />}
        <div ref={bottomRef} />
      </div>

      <div className="inp-wrap">
        {currentFile && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(200,169,110,0.15)', border: '1px solid rgba(200,169,110,0.4)', padding: '6px 12px', borderRadius: '6px', marginBottom: '8px', fontSize: '12px', color: '#e8d5a3' }}>
            📎 {currentFile.name}
            <button onClick={removeFile} style={{ background: 'transparent', border: 'none', color: '#ff4444', cursor: 'pointer', fontWeight: 'bold', marginLeft: '5px' }}>✕</button>
          </div>
        )}
        <div className="ibox" style={{ background:"rgba(255,255,255,.04)", border: `1px solid ${tab.colorBorder}` }}>
          <button onClick={() => fileInputRef.current.click()} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '18px', opacity: 0.7, padding: '0 5px' }}>📎</button>
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} style={{ display: 'none' }} accept=".pdf,.doc,.docx,.txt,image/*" />
          <textarea className="ita" placeholder={`Pergunte algo ou envie um ficheiro de ${tab.label}...`} value={input} onChange={e=>setInputs(p=>({...p,[activeId]:e.target.value}))} onKeyDown={e=>{if(e.key==="Enter" && !e.shiftKey){e.preventDefault(); sendMessage();}}} rows={1} />
          <button className="sbtn" onClick={()=>sendMessage()} disabled={loading||(!input.trim() && !currentFile)} style={{ background:tab.colorLight, color:tab.color }}>↑</button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. TELAS DE ONBOARDING 
// ============================================================================
function TelaRegistro({ onAvancar }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [aceitou, setAceitou] = useState(false);
  const [mostrarTermos, setMostrarTermos] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault(); 
    if(aceitou && senha) onAvancar({nome, email, senha}); 
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.titulo}>Criar Conta</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input style={styles.input} type="text" placeholder="Seu nome completo" value={nome} onChange={e=>setNome(e.target.value)} required />
          <input style={styles.input} type="email" placeholder="Seu e-mail" value={email} onChange={e=>setEmail(e.target.value)} required />
          <input style={styles.input} type="password" placeholder="Crie uma palavra-passe" value={senha} onChange={e=>setSenha(e.target.value)} required />
          
          <label style={{ fontSize:'13px', color:'#aaa', display:'flex', alignItems:'center', gap:'8px', marginTop:'10px' }}>
            <input type="checkbox" checked={aceitou} onChange={e=>setAceitou(e.target.checked)} style={{ cursor: 'pointer' }} /> 
            <span>Eu li e aceito os <span style={styles.link} onClick={() => setMostrarTermos(true)}>Termos de Uso</span></span>
          </label>
          <button type="submit" style={{...styles.botao, opacity: (aceitou && senha) ? 1 : 0.5}} disabled={!aceitou || !senha}>Continuar</button>
        </form>
      </div>

      {mostrarTermos && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={{...styles.titulo, fontSize: '20px'}}>Termos de Uso e Privacidade</h3>
            <div style={styles.modalScroll}>
              <p><strong>1. Privacidade:</strong> Os seus dados pessoais de registo são encriptados e nunca serão partilhados.</p><br/>
              <p><strong>2. Análise de Dados:</strong> As dúvidas académicas poderão ser analisadas de forma anónima para melhorar a IA do ArqBot.</p>
            </div>
            <button onClick={() => setMostrarTermos(false)} style={styles.btnOutline}>Fechar e Voltar</button>
          </div>
        </div>
      )}
    </div>
  );
}

function TelaPerfil({ usuario, onAvancar }) {
  const [faculdade, setFaculdade] = useState('');
  const [semestre, setSemestre] = useState('');
  const [trabalho, setTrabalho] = useState('');
  const [objetivo, setObjetivo] = useState('');

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.stepBadge}>Passo 1 de 2</div>
        <h2 style={styles.titulo}>Olá, {usuario.nome.split(' ')[0]} 👋</h2>
        <p style={{ color:'#888', marginBottom:'20px', fontSize:'14px' }}>Personalize o seu contexto de estudo.</p>
        <form onSubmit={(e) => { e.preventDefault(); onAvancar({...usuario, faculdade, semestre, trabalho, objetivo}); }} style={styles.form}>
          <input style={styles.input} type="text" placeholder="Faculdade (Ex: USP, UFBA)" value={faculdade} onChange={e=>setFaculdade(e.target.value)} required />
          <input style={styles.input} type="text" placeholder="Semestre (Ex: 2026.1)" value={semestre} onChange={e=>setSemestre(e.target.value)} required />
          
          <select style={styles.input} value={objetivo} onChange={e=>{setObjetivo(e.target.value); if(e.target.value==="Foco Exclusivo na Faculdade") setTrabalho("");}} required>
            <option value="" disabled>Qual o seu objetivo principal?</option>
            <option value="Foco Exclusivo na Faculdade">Apenas focado na faculdade (Quero passar às disciplinas)</option>
            <option value="Mercado de Trabalho">Foco no Mercado de Trabalho</option>
            <option value="Concursos Públicos">Foco em Concursos Públicos</option>
            <option value="Empreender na Arquitetura">Abrir o meu próprio estúdio/escritório</option>
          </select>

          {objetivo !== "Foco Exclusivo na Faculdade" && (
            <input style={styles.input} type="text" placeholder="Onde estagia/trabalha? (Opcional)" value={trabalho} onChange={e=>setTrabalho(e.target.value)} />
          )}
          
          <button type="submit" style={styles.botao}>Próximo Passo</button>
        </form>
      </div>
    </div>
  );
}

function TelaMaterias({ onAvancar }) {
  const [materias, setMaterias] = useState([{ id: Date.now(), nome: '', ementa: '', arquivo: null }]);

  const addMateria = () => { if (materias.length < 4) setMaterias([...materias, { id: Date.now(), nome: '', ementa: '', arquivo: null }]); };
  const removeMateria = (id) => setMaterias(materias.filter(m => m.id !== id));
  
  const updateMateria = (id, field, value) => {
    setMaterias(materias.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const handleFileUpload = (id, e) => {
    const file = e.target.files[0];
    if (file) {
      updateMateria(id, 'arquivo', file);
      const mat = materias.find(m => m.id === id);
      if (!mat.ementa) {
        updateMateria(id, 'ementa', `[Conteúdo baseado no ficheiro anexado: ${file.name}]`);
      }
    }
  };

  const handleSubmit = (e) => { e.preventDefault(); onAvancar(materias); };

  return (
    <div style={{...styles.container, alignItems: 'flex-start', paddingTop: '40px'}}>
      <div style={{...styles.card, maxWidth: '500px'}}>
        <div style={styles.stepBadge}>Passo 2 de 2</div>
        <h2 style={styles.titulo}>As suas Disciplinas</h2>
        <p style={{ color:'#888', marginBottom:'20px', fontSize:'14px' }}>Adicione até 4 disciplinas. Pode colar o texto da ementa ou enviar um PDF.</p>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          {materias.map((mat, index) => (
            <div key={mat.id} style={styles.materiaBox}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
                <span style={{fontWeight: 'bold', color: '#e8d5a3', fontSize: '14px'}}>Disciplina {index + 1}</span>
                {materias.length > 1 && <button type="button" onClick={() => removeMateria(mat.id)} style={styles.removeBtn}>Remover</button>}
              </div>
              
              <input style={styles.input} type="text" placeholder="Nome (Ex: Projeto I, Geometria)" value={mat.nome} onChange={e=>updateMateria(mat.id, 'nome', e.target.value)} required />
              
              <div style={{ marginTop: '12px', marginBottom: '8px' }}>
                <label style={styles.uploadBtnLabel}>
                  📎 Anexar PDF / Ementa
                  <input type="file" style={{ display: 'none' }} onChange={(e) => handleFileUpload(mat.id, e)} accept=".pdf,.doc,.docx,.txt,image/*" />
                </label>
              </div>

              {mat.arquivo ? (
                <div style={styles.fileAttachedBadge}>
                  📄 {mat.arquivo.name}
                  <button type="button" onClick={() => updateMateria(mat.id, 'arquivo', null)} style={{background:'transparent', border:'none', color:'#ff4444', cursor:'pointer', fontWeight:'bold', marginLeft:'8px'}}>✕</button>
                </div>
              ) : (
                <textarea style={{...styles.input, height: '80px', resize: 'none'}} placeholder="Cole o texto da ementa aqui ou anexe o ficheiro acima..." value={mat.ementa} onChange={e=>updateMateria(mat.id, 'ementa', e.target.value)} required={!mat.arquivo} />
              )}
            </div>
          ))}
          {materias.length < 4 && <button type="button" onClick={addMateria} style={styles.addBtn}>+ Adicionar outra disciplina</button>}
          <button type="submit" style={{...styles.botao, marginTop: '20px'}}>Finalizar e Entrar no ArqBot</button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 5. CONTROLADOR DE FLUXO PRINCIPAL (APP)
// ============================================================================
export default function App() {
  const [fase, setFase] = useState('registro'); 
  const [usuario, setUsuario] = useState({});
  const [materias, setMaterias] = useState([]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Mono:wght@300;400;500&family=Lora:ital,wght@0,400;0,600;1,400&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        body{background:#090e0a;color:#d4ddd5;font-family:'Lora',Georgia,serif}
        ::-webkit-scrollbar{width:4px;height:0}
        ::-webkit-scrollbar-thumb{background:rgba(200,169,110,0.2);border-radius:10px}
        @keyframes bounce{0%,80%,100%{transform:translateY(0);opacity:.5}40%{transform:translateY(-6px);opacity:1}}
        .root{display:flex;flex-direction:column;height:100vh;overflow:hidden;background:#090e0a}
        .nav{display:flex;align-items:stretch;background:rgba(6,10,7,.98);border-bottom:1px solid rgba(255,255,255,.07);min-height:50px;overflow-x:auto;flex-shrink:0}
        .brand{display:flex;align-items:center;gap:9px;padding:0 14px 0 12px;border-right:1px solid rgba(255,255,255,.07);flex-shrink:0;margin-right:4px}
        .brand-icon{width:26px;height:26px;border-radius:7px;background:linear-gradient(135deg,#1a2f1c,#2d4a30);border:1px solid #c8a96e;display:flex;align-items:center;justify-content:center;font-size:12px}
        .brand-text{font-family:'Playfair Display',serif;font-weight:900;font-size:.88rem;color:#e8d5a3}
        .brand-sub{font-family:'DM Mono',monospace;font-size:.52rem;color:rgba(200,169,110,.5);letter-spacing:.1em;text-transform:uppercase}
        .tab{display:flex;flex-direction:column;justify-content:center;padding:0 13px;cursor:pointer;border:none;background:transparent;border-bottom:2.5px solid transparent;transition:all .18s;min-width:80px;flex-shrink:0;color:rgba(212,221,213,.45);font-family:'Lora',serif;}
        .tab:hover{color:rgba(212,221,213,.8);background:rgba(255,255,255,.025)}
        .tab.active{color:#e8d5a3}
        .tab-label{font-family:'DM Mono',monospace;font-size:.67rem;font-weight:500;display:flex;align-items:center;gap:4px}
        .sbar{padding:9px 18px;display:flex;align-items:center;gap:11px;border-bottom:1px solid rgba(255,255,255,.05);background:rgba(8,13,9,.8);flex-shrink:0}
        .sbar-icon{width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0}
        .sbar-name{font-family:'Playfair Display',serif;font-weight:700;font-size:.9rem;color:#e8d5a3}
        .sbar-sub{font-family:'DM Mono',monospace;font-size:.6rem;opacity:.5;margin-top:1px}
        .msgs{flex:1;overflow-y:auto;padding:18px 18px 8px;display:flex;flex-direction:column}
        .qwrap{display:flex;flex-wrap:wrap;gap:8px;margin-top:15px;margin-bottom:15px;}
        .qbtn{background:rgba(255,255,255,0.03);border:1px solid rgba(200,169,110,0.3);color:#d4ddd5;padding:8px 14px;border-radius:20px;font-size:0.8rem;cursor:pointer;transition:all 0.2s;display:flex;align-items:center;gap:6px;}
        .qbtn:hover{background:rgba(200,169,110,0.1);border-color:#c8a96e;}
        .inp-wrap{padding:12px 18px;flex-shrink:0;border-top:1px solid rgba(255,255,255,.06);background:rgba(8,13,9,.95)}
        .ibox{display:flex;gap:8px;align-items:flex-end;border-radius:12px;padding:8px 12px;}
        .ita{flex:1;background:transparent;border:none;outline:none;color:#d4ddd5;font-family:'Lora',serif;font-size:.86rem;resize:none;min-height:22px;max-height:155px;line-height:1.5}
        .sbtn{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:14px;cursor:pointer;flex-shrink:0;border:none}
      `}</style>
      
      {fase === 'registro' && <TelaRegistro onAvancar={(d) => { setUsuario({...usuario, ...d}); setFase('perfil'); }} />}
      {fase === 'perfil' && <TelaPerfil usuario={usuario} onAvancar={(d) => { setUsuario(d); setFase('materias'); }} />}
      {fase === 'materias' && <TelaMaterias onAvancar={(m) => { setMaterias(m); setFase('app'); }} />}
      {fase === 'app' && <ArqBotInterface usuarioDinamico={usuario} materiasUser={materias} resetarDemo={() => {setFase('registro'); setMaterias([]);}} />}
    </>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#090e0a', fontFamily: 'Inter, sans-serif' },
  card: { backgroundColor: '#141c16', padding: '35px', borderRadius: '12px', width: '100%', maxWidth: '400px', border: '1px solid #243c26' },
  stepBadge: { backgroundColor: 'rgba(200,169,110,0.15)', color: '#c8a96e', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', display: 'inline-block', marginBottom: '15px', fontWeight: 'bold' },
  titulo: { color: '#e8d5a3', margin: '0 0 10px 0', fontSize: '24px', fontFamily:"'Playfair Display',serif" },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  input: { padding: '14px', borderRadius: '8px', border: '1px solid #2d4a30', backgroundColor: '#0e140f', color: '#FFF', fontSize: '14px', width: '100%' },
  botao: { padding: '16px', borderRadius: '8px', border: 'none', backgroundColor: '#c8a96e', color: '#000', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', marginTop: '5px' },
  materiaBox: { backgroundColor: '#0e140f', border: '1px solid #243c26', borderRadius: '8px', padding: '15px' },
  addBtn: { backgroundColor: 'transparent', border: '1px dashed #2d4a30', color: '#8a9e8f', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  removeBtn: { backgroundColor: 'transparent', border: 'none', color: '#ff4444', fontSize: '12px', cursor: 'pointer' },
  link: { color: '#c8a96e', textDecoration: 'underline', cursor: 'pointer' },
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  modal: { backgroundColor: '#141c16', padding: '30px', borderRadius: '12px', width: '90%', maxWidth: '450px', border: '1px solid #243c26' },
  modalScroll: { maxHeight: '300px', overflowY: 'auto', color: '#aaa', fontSize: '14px', lineHeight: '1.6', margin: '20px 0', paddingRight: '10px' },
  btnOutline: { width: '100%', padding: '14px', borderRadius: '8px', border: '1px solid #c8a96e', backgroundColor: 'transparent', color: '#c8a96e', fontWeight: 'bold', cursor: 'pointer' },
  uploadBtnLabel: { display: 'inline-block', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid #3f3f46', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', color: '#d4ddd5', cursor: 'pointer' },
  fileAttachedBadge: { backgroundColor: 'rgba(106,170,138,0.15)', border: '1px solid rgba(106,170,138,0.4)', padding: '10px 12px', borderRadius: '8px', color: '#8a9e8f', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }
};