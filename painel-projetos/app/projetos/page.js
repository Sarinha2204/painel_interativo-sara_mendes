"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const AREAS = ["Frontend", "Backend", "Mobile", "DevOps"];
const CHAVE = "projetos-integradores-ads";
const FORM_VAZIO = { nome: "", area: "", prazo: "" };

export default function PaginaProjetos() {
  const [form, setForm] = useState(FORM_VAZIO);
  const [tocado, setTocado] = useState({});
  const [mensagem, setMensagem] = useState("");
  const [projetos, setProjetos] = useState([]);
  const [armazenamento, setArmazenamento] = useState("carregando");
  const [busca, setBusca] = useState("");
  const [areaFiltro, setAreaFiltro] = useState("Todas");

  const nomeRef = useRef(null);
  const areaRef = useRef(null);
  const prazoRef = useRef(null);

  // Carrega os dados uma única vez, somente no navegador
  useEffect(() => {
    const temporizador = setTimeout(() => {
      try {
        const dados = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
        if (!Array.isArray(dados)) throw new Error("Formato inválido");
        setProjetos(dados);
        setArmazenamento("pronto");
      } catch {
        setArmazenamento("erro");
      }
    }, 0);

    return () => clearTimeout(temporizador);
  }, []);

  // Grava somente depois que a leitura terminou com sucesso
  useEffect(() => {
    if (armazenamento !== "pronto") return;

    try {
      localStorage.setItem(CHAVE, JSON.stringify(projetos));
    } catch {
      console.warn("Não foi possível salvar os projetos.");
    }
  }, [projetos, armazenamento]);

  const projetosFiltrados = useMemo(() => {
    if (process.env.NODE_ENV === "development") {
      console.count("Filtragem executada");
    }
    const termo = busca.trim().toLowerCase();

    return projetos.filter(
      (projeto) =>
        (areaFiltro === "Todas" || projeto.area === areaFiltro) &&
        projeto.nome.toLowerCase().includes(termo)
    );
  }, [projetos, busca, areaFiltro]);

  const erros = {
    nome:
      form.nome.trim().length < 5
        ? "O nome deve ter no mínimo 5 caracteres."
        : "",
    area: form.area ? "" : "Selecione a área temática.",
    prazo: form.prazo ? "" : "Informe uma data completa.",
  };

  const nomeInvalido = Boolean(tocado.nome && erros.nome);
  const areaInvalida = Boolean(tocado.area && erros.area);
  const prazoInvalido = Boolean(tocado.prazo && erros.prazo);

  function atualizarCampo(evento) {
    const { name, value } = evento.target;
    setForm((atual) => ({ ...atual, [name]: value }));
    setTocado((atual) => ({ ...atual, [name]: true }));
    setMensagem("");
  }

  function cadastrar(evento) {
    evento.preventDefault();
    setTocado({ nome: true, area: true, prazo: true });

    if (erros.nome || erros.area || erros.prazo) {
      setMensagem("Cadastro não realizado. Corrija os campos indicados.");
      if (erros.nome) nomeRef.current.focus();
      else if (erros.area) areaRef.current.focus();
      else prazoRef.current.focus();
      return;
    }

    const novo = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      nome: form.nome.trim(),
      area: form.area,
      prazo: form.prazo,
    };

    setProjetos((atuais) => [...atuais, novo]);
    setForm(FORM_VAZIO);
    setTocado({});
    setMensagem(`Projeto ${novo.nome} cadastrado.`);
  }

  let aviso = "";
  if (armazenamento === "carregando") aviso = "Carregando projetos...";
  else if (projetos.length === 0) aviso = "Nenhum projeto cadastrado.";
  else if (projetosFiltrados.length === 0)
    aviso = "Nenhum projeto corresponde aos filtros.";

  return (
    <>
      <header className="cabecalho">
        <h1>Painel de Gestão de Projetos</h1>
        <p>Cadastro e acompanhamento dos Projetos Integradores de ADS.</p>
      </header>

      <main className="painel">
        <section className="cartao" aria-labelledby="titulo-cadastro">
          <h2 id="titulo-cadastro">Novo projeto</h2>
          <p>Todos os campos com * são obrigatórios.</p>

          <form onSubmit={cadastrar} noValidate>
            <label htmlFor="nome">Nome do Projeto *</label>
            <input
              ref={nomeRef}
              id="nome"
              name="nome"
              type="text"
              value={form.nome}
              onChange={atualizarCampo}
              required
              aria-invalid={nomeInvalido}
              aria-describedby={
                nomeInvalido ? "nome-ajuda nome-erro" : "nome-ajuda"
              }
            />
            <small id="nome-ajuda">Mínimo de 5 caracteres.</small>
            {nomeInvalido && (
              <p id="nome-erro" className="erro">{erros.nome}</p>
            )}

            <label htmlFor="area">Área Temática *</label>
            <select
              ref={areaRef}
              id="area"
              name="area"
              value={form.area}
              onChange={atualizarCampo}
              required
              aria-invalid={areaInvalida}
              aria-describedby={areaInvalida ? "area-erro" : undefined}
            >
              <option value="">Selecione</option>
              {AREAS.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
            {areaInvalida && (
              <p id="area-erro" className="erro">{erros.area}</p>
            )}

            <label htmlFor="prazo">Prazo de Conclusão *</label>
            <input
              ref={prazoRef}
              id="prazo"
              name="prazo"
              type="date"
              value={form.prazo}
              onChange={atualizarCampo}
              required
              aria-invalid={prazoInvalido}
              aria-describedby={prazoInvalido ? "prazo-erro" : undefined}
            />
            {prazoInvalido && (
              <p id="prazo-erro" className="erro">{erros.prazo}</p>
            )}

            <button type="submit" disabled={armazenamento === "carregando"}>
              Cadastrar projeto
            </button>
            <p role="status">{mensagem}</p>
          </form>
        </section>

        <section className="cartao" aria-labelledby="titulo-lista">
          <h2 id="titulo-lista">Projetos cadastrados</h2>

          {armazenamento === "erro" && (
            <p role="alert" className="erro">
              Não foi possível ler os dados salvos. Novos projetos não serão
              gravados.
            </p>
          )}

          <div className="filtros">
            <div>
              <label htmlFor="busca">Pesquisar por nome</label>
              <input
                id="busca"
                type="search"
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
              />
            </div>
            <div>
              <label htmlFor="filtro-area">Filtrar por área</label>
              <select
                id="filtro-area"
                value={areaFiltro}
                onChange={(evento) => setAreaFiltro(evento.target.value)}
              >
                <option value="Todas">Todas as áreas</option>
                {AREAS.map((area) => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>
          </div>

          <p role="status">
            {aviso || `Projetos exibidos: ${projetosFiltrados.length}`}
          </p>

          <ul className="lista">
            {projetosFiltrados.map((projeto) => (
              <li key={projeto.id}>
                <h3>{projeto.nome}</h3>
                <span className={`etiqueta ${projeto.area.toLowerCase()}`}>
                  {projeto.area}
                </span>
                <p>
                  Prazo:{" "}
                  <time dateTime={projeto.prazo}>
                    {projeto.prazo.split("-").reverse().join("/")}
                  </time>
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}