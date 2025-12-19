const STORAGE_KEY = "cadastros";

function getCadastros() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function salvarCadastros(lista) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
}

function cadastrar(event) {
  event.preventDefault();

  const lista = getCadastros();
  const idEditando = Number(localStorage.getItem("cadastroEditando"));

  const dadosFormulario = {
    local: document.getElementById("local").value,
    responsavel: document.getElementById("responsavel").value,
    departamento: document.getElementById("departamento").value,
    data: document.getElementById("data").value,
    inicio: document.getElementById("inicio").value,
    fim: document.getElementById("fim").value,
    nome: document.getElementById("nome").value,
    documento: document.getElementById("documento").value
  };

  // Validação
  for (let campo in dadosFormulario) {
    if (!dadosFormulario[campo]) {
      alert("Preencha todos os campos.");
      return;
    }
  }

  if (idEditando) {
    // 🔥 ATUALIZA O CADASTRO EXISTENTE
    const index = lista.findIndex(item => item.id === idEditando);

    if (index !== -1) {
      lista[index] = {
        ...lista[index],
        ...dadosFormulario
      };
    }

    localStorage.removeItem("cadastroEditando");
    alert("Cadastro atualizado com sucesso!");
  } else {
    // 🆕 NOVO CADASTRO
    lista.push({
      id: Date.now(),
      ...dadosFormulario,
      status: "A confirmar"
    });

    alert("Cadastro criado com sucesso!");
  }

  salvarCadastros(lista);
  event.target.reset();

  window.location.replace("listagem.html");
}

document.addEventListener("DOMContentLoaded", aplicarFiltros);


function listar() {
  const tabela = document.getElementById("tabela");
  if (!tabela) return;

  tabela.innerHTML = "";

  const lista = getCadastros();

  lista.forEach(item => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
  <td>${item.data}</td>
  <td>${item.local}</td>
  <td>${item.inicio} - ${item.fim}</td>
  <td>${item.nome}</td>

  <td>
    <select 
      class="status-select ${item.status.replace(" ", "-").toLowerCase()}"
      onchange="alterarStatus(${item.id}, this.value)">
      
      <option ${item.status === "A confirmar" ? "selected" : ""}>A confirmar</option>
      <option ${item.status === "Confirmado" ? "selected" : ""}>Confirmado</option>
      <option ${item.status === "Recusado" ? "selected" : ""}>Recusado</option>
    </select>
  </td>

  <td>
  <button onclick="editarCadastro(${item.id})">
    Editar
  </button>
  <button onclick="excluirCadastro(${item.id})">
    Excluir
  </button>
</td>

`;


    tabela.appendChild(tr);
  });
}



function alterarStatus(id, novoStatus) {
  const lista = getCadastros();
  const item = lista.find(c => c.id === id);

  if (item) {
    item.status = novoStatus;
    salvarCadastros(lista);
  }

  // Atualiza visualmente SEM F5
  const select = event.target;

  select.className = "status-select " + 
    novoStatus.replace(" ", "-").toLowerCase();
}

function buscar() {
  aplicarFiltros();
}


function excluirCadastro(id) {
  const confirmar = confirm("Tem certeza que deseja excluir este cadastro?");
  if (!confirmar) return;

  let lista = getCadastros();
  lista = lista.filter(item => item.id !== id);

  salvarCadastros(lista);

  // 🔥 atualiza a tabela na hora (sem F5)
  listar();
}


function editarCadastro(id) {
  // salva o ID que será editado
  localStorage.setItem("cadastroEditando", id);

  // redireciona para a tela de cadastro
  window.location.href = "cadastro.html";
}

function carregarCadastroParaEdicao() {
  const idEditando = Number(localStorage.getItem("cadastroEditando"));
  if (!idEditando) return;

  const lista = getCadastros();
  const cadastro = lista.find(item => item.id === idEditando);
  if (!cadastro) return;

  const campos = [
    "local",
    "responsavel",
    "departamento",
    "data",
    "inicio",
    "fim",
    "nome",
    "documento"
  ];

  campos.forEach(campo => {
    const input = document.getElementById(campo);
    if (input && cadastro[campo] !== undefined) {
      input.value = cadastro[campo];
    }
  });
}

function carregarDashboard() {
  const lista = getCadastros();

  document.getElementById("total").innerText = lista.length;

  document.getElementById("confirmados").innerText =
    lista.filter(item => item.status === "Confirmado").length;

  document.getElementById("pendentes").innerText =
    lista.filter(item => item.status === "A confirmar").length;

  document.getElementById("recusados").innerText =
    lista.filter(item => item.status === "Recusado").length;
}

function filtrarPorData() {
  aplicarFiltros();
}


function aplicarFiltros() {
  const texto = document.querySelector("input[onkeyup='buscar(this.value)']")?.value.toLowerCase() || "";
  const dataInicio = document.getElementById("dataInicio")?.value || "";
  const dataFim = document.getElementById("dataFim")?.value || "";

  const tabela = document.getElementById("tabela");
  if (!tabela) return;

  tabela.innerHTML = "";

  let lista = getCadastros();

  // 🔍 FILTRO POR TEXTO
  if (texto) {
    lista = lista.filter(item =>
      Object.values(item)
        .join(" ")
        .toLowerCase()
        .includes(texto)
    );
  }

  // 📅 FILTRO POR DATA
  lista = lista.filter(item => {
    if (dataInicio && item.data < dataInicio) return false;
    if (dataFim && item.data > dataFim) return false;
    return true;
  });

  // 🧱 RENDERIZA TABELA
  lista.forEach(item => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${item.data}</td>
      <td>${item.local}</td>
      <td>${item.inicio} - ${item.fim}</td>
      <td>${item.nome}</td>

      <td>
        <select 
          class="status-select ${item.status.replace(" ", "-").toLowerCase()}"
          onchange="alterarStatus(${item.id}, this.value)">
          
          <option ${item.status === "A confirmar" ? "selected" : ""}>A confirmar</option>
          <option ${item.status === "Confirmado" ? "selected" : ""}>Confirmado</option>
          <option ${item.status === "Recusado" ? "selected" : ""}>Recusado</option>
        </select>
      </td>

      <td>
        <button onclick="editarCadastro(${item.id})">Editar</button>
        <button onclick="excluirCadastro(${item.id})">Excluir</button>
      </td>
    `;

    tabela.appendChild(tr);
  });
}



