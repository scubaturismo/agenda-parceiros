# Agenda Scuba – Parceiros: como colocar no ar

Este é um site de uso interno. Cada parceiro recebe um link próprio, vê as vagas de cada saída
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
   acessar a Agenda, a Planilha e o Gmail. Depois disso a planilha terá as abas **Parceiros** e **Reservas**.
4. Clique em **Implantar → Nova implantação → Aplicativo da Web**:
   - Executar como: **Eu (scuba.caravelas@gmail.com)**
   - Quem pode acessar: **Qualquer pessoa**
5. Copie a URL que termina em `/exec`.

## 2. Cadastrar os parceiros

Na aba **Parceiros**, uma linha para cada parceiro:

| Código | Nome | Ativo |
|---|---|---|
| a7k2m9q4 | Agência Fulano | SIM |
| x3p8r1t6 | Pousada Beltrano | SIM |

- O **código** é a "senha" do link: use algo difícil de adivinhar (8 letras e números aleatórios).
- Para tirar o acesso de alguém, troque **Ativo** para `NÃO`.

## 3. Publicar o site no GitHub

1. Crie um repositório no GitHub (ex.: `agenda-parceiros`) e envie os arquivos desta pasta.
   A pasta `apps-script` não é usada pelo site; pode ficar só como cópia.
2. Em `config.js`, cole a URL do passo 1 em `apiUrl`.
3. No repositório: **Settings → Pages → Branch: main / (root) → Save**.
4. O link de cada parceiro fica assim:
   `https://SEU-USUARIO.github.io/agenda-parceiros/?p=CODIGO_DO_PARCEIRO`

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

## Limites

- O link com código não é uma senha de verdade: quem tiver o link entra como aquele parceiro.
  Não publique os links em lugares abertos.
- Lotação e barcos ficam no topo do `Codigo.gs` (`BARCOS`). Ao mudar, use **Implantar →
  Gerenciar implantações → Editar → Nova versão** para valer.
