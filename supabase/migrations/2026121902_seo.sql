begin;
-- O editor atual envia estas colunas mesmo nas bases sem a migração de busca de novembro.
alter table public.journal add column if not exists search_keywords text[] not null default '{}';
alter table public.products add column if not exists search_keywords text[] not null default '{}';
alter table public.journal add column if not exists seo_description varchar(155);
alter table public.products add column if not exists seo_description varchar(155);
-- As resenhas e os produtos já possuem resumos em content_summaries.
update public.journal j set seo_description = v.description
from (values
  ('7ec03798-9a1b-4054-abf1-4d45e4e63c6b'::uuid, 'Quando o fogacho me acorda de madrugada, até o lençol vira inimigo. Conto como é dividir a cama com esse calor inesperado.'),
  ('b88f6851-ecef-4a0a-b7e4-fca0f79e356e'::uuid, 'Eu já impliquei com o espelho. Hoje quero conversar sobre o que ganho quando tenho a sorte de fazer mais um aniversário.'),
  ('5e206400-bc7a-44f4-9979-6463bae1fa59'::uuid, 'Abro meu diário para contar o que pesou na minha decisão de fazer terapia hormonal e as dúvidas que levei à consulta.'),
  ('f51c90e5-c44f-4b4a-81b6-7caf5d221690'::uuid, 'Aos 50, faço as contas das escolhas que tomei e da liberdade que ainda quero conquistar.'),
  ('26052a74-cf8a-408b-907e-39afc3223868'::uuid, 'Entre um leque e um comentário inconveniente, conto como atravesso os fogachos sem perder o humor.'),
  ('52b9bb33-b3b6-4d50-9a32-208cff360e9e'::uuid, 'Eu entrei aqui pra quê mesmo? Vamos conversar sobre a atenção que some no meio das tarefas do dia.'),
  ('82edc46e-f199-4973-9430-6e8819335837'::uuid, 'A memória saiu de casa e levou minha paciência junto. Conto como lido com os esquecimentos na maturidade.'),
  ('ff0b39f1-0400-46b6-a4c7-bfdeec8a3ab3'::uuid, 'Quase caí na tentação de uma oferta de beleza. Conto o que me fez desconfiar antes de abrir a carteira.'),
  ('de2a5865-b71d-4d40-9668-01562e956b6f'::uuid, 'Quero celebrar o que a maturidade me trouxe, inclusive a coragem de rir das minhas próprias certezas.'),
  ('fcc182a7-e9d4-499f-aabd-b690a331cb62'::uuid, 'Já reparou como todo mundo tem opinião sobre nossas escolhas? Conto como aprendi a ouvir mais a minha.'),
  ('17558f92-984a-42d5-ab87-4054daaf597a'::uuid, 'Divido os caminhos que uso para encontrar meus produtos de skincare e os cuidados que tomo antes de comprar.'),
  ('753625a9-8b66-415f-b27b-90104d5bd89e'::uuid, 'Depois de tantos anos de trabalho, por que parece que ninguém vê o que aprendi? Quero falar de experiência e invisibilidade.'),
  ('8acf446c-c70a-49ea-a945-394eace8daf5'::uuid, 'Abri espaço para o que ainda quero viver. Vem conversar sobre o alívio de deixar algumas coisas pelo caminho.'),
  ('cd2bf640-1091-446c-9540-0d8f4dd975cd'::uuid, 'Entre o que meus filhos precisam e o que eu desejo, onde fico eu? Abro o jogo sobre culpa e maternidade.'),
  ('8758444b-00e2-4a21-bb9c-9e32244f2946'::uuid, 'Achei que já conhecia todas as surpresas do amor. Aí veio o frio na barriga de namorar depois dos 50.'),
  ('bd4e6442-0ace-4133-a14c-649ac58008c1'::uuid, 'Quero conversar sem constrangimento sobre desejo, intimidade e a redescoberta do prazer depois dos 50.'),
  ('212bc909-1b81-41fe-b02b-297cac900ffc'::uuid, 'Experimentei deixar a lista de tarefas de lado. O desafio foi descansar sem ensaiar uma desculpa.'),
  ('935f09b0-3a75-42e8-bb9f-2fd1ae35b699'::uuid, 'A balança tem opinião demais sobre o meu dia. Conto como é negociar com o espelho na maturidade.'),
  ('de44bf7f-5dab-4fca-aa91-0cbfb34eea49'::uuid, 'Meus braços ficaram curtos ou a letra encolheu? Conto quando percebi que minha visão também estava mudando.'),
  ('5ba9494f-9013-415a-8b00-6b6c6cf87fd9'::uuid, 'Minha cabeça ainda faz planos de 30 e meu corpo lembra que tenho 54. Como conciliar os dois?'),
  ('60a16521-6bb2-4116-8357-25506497602c'::uuid, 'O que ainda quero viver? Uma conversa sobre a coragem de buscar a felicidade em qualquer idade.'),
  ('a5772270-7ace-445e-a6bf-760603a7489d'::uuid, 'Quando a vontade de ficar quieta pede mais atenção? Divido minhas dúvidas sobre descanso, cansaço e isolamento.'),
  ('7dd3b9ec-af28-4dbf-b7ca-a13131dcb21c'::uuid, 'Fui conhecer o MenoMEC e conto como ele organiza as perguntas sobre os sintomas da menopausa.'),
  ('ae023d22-3285-43f3-a827-4a4f1ff1ba3b'::uuid, 'Entre o conselho da amiga e a prateleira cheia, conto o que levo em conta para escolher um creme.'),
  ('423f741c-bb73-4774-aec1-6d4ca588363f'::uuid, 'Sou a Luana e quero te contar como nasceu o Entreluar e por que abri esta roda de conversa.'),
  ('4b0e02fd-86a9-4474-a311-9c6b912c6474'::uuid, 'Pintar ou assumir os brancos? Aos 50, tenho algumas coisas a dizer sobre quem fiscaliza a minha raiz.'),
  ('35eda7de-9b9b-4348-9e92-ee98c67d3d66'::uuid, 'Tem dia em que dou conta de tudo e esqueço de mim. Quero conversar sobre a carga invisível e a falta que faz um carinho.'),
  ('ded7904e-7199-4187-96a6-c3b8fc0834fa'::uuid, 'Reuni as mudanças que me fizeram perguntar se a pré-menopausa tinha começado e as dúvidas que vieram junto.'),
  ('c9d953fd-8395-4bf7-8740-b4b871b8b2bd'::uuid, 'Organizei as perguntas que eu queria ter feito antes sobre as fases da menopausa e as mudanças no meu corpo.')
) v(id, description)
where j.id = v.id and j.seo_description is null;
commit;
