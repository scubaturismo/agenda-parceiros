# Agenda Scuba – Parceiros: como colocar no ar

Este é um site de uso interno. Todos os parceiros usam o mesmo link: entram com o próprio nome, veem as vagas de cada saída
e faz **pré-reservas** com o nome dos clientes. A reserva oficial continua sendo feita pela Scuba.

```
Google Agenda (privada) ─┐
                         ├─> Apps Script ──> site no GitHub Pages ──> parceiros
Planilha "Reservas" ─────┘        ↑
                                  └── pré-reservas enviadas pelos parceiros
```

## 1. Planilha + Apps Script (conta scuba.caravelas@gmail.com)

1. Crie uma planilha no Google Sheets chamada **Reservas Scuba**.
2. Abra **Extensões → Apps Script**, apague o conteúdo e cole o arquivo `apps-script/Codigo.gs`.
3. Escolha a função **configurar** e clique em **Executar**. O Google vai pedir autorização para
   acessar a Agenda, a Planilha e o Gmail. Depois disso a planilha terá a aba **Reservas**.
4. Clique em **Implantar → Nova implantação → Aplicativo da Web**:
   - Executar como: **Eu (scuba.caravelas@gmail.com)**
   - Quem pode acessar: **Qualquer pessoa**
5. Copie a URL que termina em `/exec`.

## 2. Acesso dos parceiros

Não há cadastro: o parceiro abre o link, digita o nome (e, se quiser, a agência) e entra.
O nome fica salvo no navegador dele, e cada parceiro vê o status das próprias pré-reservas pelo nome.

## 3. Publicar o site no GitHub

1. Crie um repositório no GitHub (ex.: `agenda-parceiros`) e envie os arquivos desta pasta.
   A pasta `apps-script` não é usada pelo site; pode ficar só como cópia.
2. Em `config.js`, cole a URL do passo 1 em `apiUrl`.
3. No repositório: **Settings → Pages → Branch: main / (root) → Save**.
4. O link para mandar aos parceiros é `https://scubaturismo.github.io/agenda-parceiros/`

## 4. Uso no dia a dia

**Na Agenda Google**, na descrição de cada saída (todas as linhas são opcionais):

```
Barco: Terra Matter
Ocupadas: 8
Valor: R$ 850
```

- `Barco`: `Terra Matter` ou `Nega do Leite`. Sem essa linha, vale Terra Matter.
  - Terra Matter: **10 vagas no pernoite** (limite de camas) e **17 no bate-volta** (saída que começa e termina no mesmo dia).
  - Nega do Leite: 20 vagas.
  - Saídas de pesquisa (*Tamar* e *Projeto Coral Ciência Cidadã*): sempre 10 vagas, inclusive no bate-volta, por causa dos pesquisadores a bordo.
- `Lotação`: opcional, troca o número de vagas só daquela saída (ex.: `Lotação: 12`).
- `Ocupadas`: vagas que a própria Scuba já vendeu. São descontadas das vagas livres.
- O título define o produto pelas palavras: *Abrolhos, Parcel, Canoa, IMD, Tamar/Tartaruga, Coral Cidadã* ou *Ciência Cidadã*.
- Eventos com *Manutenção, Pesca Sub, Yemanjá, Reunião, Fechado* ou *Privado* no título **não aparecem**.

**Na planilha, aba Reservas**, cada pré-reserva chega como `pendente`. Você também recebe um e-mail.

- `confirmada`: depois de fazer a reserva oficial no sistema da Scuba.
- `cancelada`: as vagas voltam a ficar livres.

O parceiro vê o status das próprias pré-reservas no site.

Na pré-reserva, o parceiro também marca **opcionais** (batismo, mergulho credenciado, foto sub, drone, canoa
havaiana, com quantas pessoas em cada) e o **pagamento** (não pagou / sinal / tudo, com o valor).
Eles chegam nas colunas `Opcionais` e `Pagamento` da planilha. Você pode corrigir essas colunas à mão
(ex.: `Sinal pago · R$ 180`, `Pago integral`, `Batismo ×2 · Drone`).

## 5. Área da Scuba (controle de reservas)

Link: **https://scubaturismo.github.io/agenda-parceiros/#controle** (também em "Área da Scuba", no rodapé).

Mostra cada saída com todos os agendados: nomes, telefone (abre o WhatsApp), quem agendou, pagamento,
opcionais, observação e status. Também tem o total de opcionais por saída e o botão **Copiar lista de embarque**.

Ela abre só com a **chave da Scuba**. A chave fica guardada no Apps Script, nunca no site.

**Para ligar (uma vez):**

1. No Apps Script, troque todo o código de `Codigo.gs` pelo deste repositório e salve.
2. No topo, escolha a função **criarChaveAdmin** e clique em **Executar**. A chave aparece no
   **Registro de execução**. Guarde a chave e passe só para a equipe.
3. Clique em **Implantar → Gerenciar implantações → lápis (Editar) → Versão: Nova versão → Implantar**.
   O link do Apps Script continua o mesmo.

Para trocar a chave (ex.: alguém saiu da equipe): **Configurações do projeto → Propriedades do script →
CHAVE_ADMIN**. Troque o valor, ou apague e rode `criarChaveAdmin` de novo.

## Limites

- Não há senha: quem tiver o link entra e pode fazer pré-reservas com qualquer nome.
  Não publique o link em lugares abertos; toda pré-reserva chega como `pendente` para a Scuba conferir.
- Lotação e barcos ficam no topo do `Codigo.gs` (`BARCOS`). Ao mudar, use **Implantar →
  Gerenciar implantações → Editar → Nova versão** para valer.
