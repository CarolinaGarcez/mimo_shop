# Metodologia de cálculos

Nenhum cálculo astrológico completo está implementado ou aprovado. A saída deve ser baseada em posições astronômicas calculadas por método documentado, nunca em tabelas simplificadas apresentadas como precisão real.

Antes da implementação, especificar: referencial e zodíaco tropical; efemérides e intervalo de validade; escalas de tempo e conversões UTC/TT; coordenadas WGS84 e convenção de longitude; fonte de coordenadas; histórico de fusos e horário de verão por local/data; política para horário desconhecido; definição do ascendente e sistema de casas, se aplicável; arredondamento, incerteza e mensagem para datas fora da cobertura.

A base de cidades usa o fuso IANA indicado pelo GeoNames e Moment Timezone com dados completos TZDB. Dados históricos podem ser incompletos por localidade, sobretudo anteriores a 1970. Se a cidade não constar, o modo manual valida latitude, longitude e identificador IANA reconhecido; nenhum offset fixo substitui o fuso histórico.

Validar Sol, Lua e ascendente contra efemérides/fontes independentes em casos documentados, incluindo limites de signos, transições de horário de verão, datas históricas, locais extremos e horários ausentes. Registrar tolerâncias e fontes antes de apresentar resultados.
