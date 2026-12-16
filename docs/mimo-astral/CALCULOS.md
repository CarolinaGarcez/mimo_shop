# Metodologia de cálculos

Nenhum cálculo está implementado ou aprovado nesta etapa. A saída deve ser baseada em posições astronômicas calculadas por método documentado, nunca em tabelas simplificadas apresentadas como precisão real.

Antes da implementação, especificar: referencial e zodíaco tropical; efemérides e intervalo de validade; escalas de tempo e conversões UTC/TT; coordenadas e convenção de longitude; fonte de coordenadas de cidades; histórico de fusos e horário de verão por local/data; política para horário desconhecido; definição do ascendente e sistema de casas, se aplicável; arredondamento, incerteza e mensagem para datas fora da cobertura.

Validar Sol, Lua e ascendente contra efemérides/fontes independentes em casos documentados, incluindo limites de signos, transições de horário de verão, datas históricas, locais extremos e horários ausentes. Registrar tolerâncias e fontes antes de apresentar resultados.
