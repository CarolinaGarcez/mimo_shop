# Inventário da base local de cidades

## Verificação da Implementação 12

Chrome headless carregou sob demanda o índice/arquivo brasileiro, pesquisou “Santos”, apresentou a sugestão “Santos — São Paulo, Brasil”, selecionou o registro GeoNames e completou o fluxo de cálculo. Dados de cidade foram atendidos pelo servidor local, sem chamada externa.

## Auditoria da Implementacao 11

A cobertura atual segue o snapshot e os critérios descritos acima. O navegador confirmou pesquisa local de Santos e carregamento sob demanda do JSON brasileiro; não houve requests a GeoNames/Nominatim com termos ou dados de nascimento. O relatório registra cobertura e tamanhos.


- Snapshot GeoNames: **2026-12-16** (obtido em 2026-12-16T13:06:13.732Z).
- Licença: **CC BY 4.0**; atribuição: [GeoNames](https://www.geonames.org/).
- Total: **70,235 localidades em 245 países/códigos territoriais**.
- Brasil: **4,423 localidades**.
- JSON total: 20.34 MiB; estimativa gzip independente por país: 5.00 MiB.

O conteúdo individual está em data/astral/cities/countries/<ISO>.json; index.json registra quantidade, tamanho e arquivo de cada país. O código especial XK do GeoNames para Kosovo não é um código ISO oficial.

Cobertura: BR.zip completo filtrado para feature class P e feature code iniciado por PPL; demais países vêm de cities5000.zip sob o mesmo filtro. A cobertura internacional, portanto, favorece lugares com população acima de 5.000 e capitais; não inclui toda aldeia/localidade internacional. Brasil inclui registros PPL de todos os portes disponíveis no dump. Esses registros são localidades povoadas do GeoNames, não uma lista legal de municípios.

Nomes alternativos vêm do campo alternatenames e do asciiname quando distintos. Não são todos os nomes multilíngues do arquivo separado alternateNamesV2.zip (196 MB compactado nesta data), e podem conter variantes automáticas/noisy sem rótulo de idioma. Registros sem fuso reconhecido e registros inválidos descartados: 0 e 0.

## Países e quantidade de localidades

| Código | País/território (GeoNames) | Localidades |
|---|---|---:|
| AD | Andorra | 7 |
| AE | United Arab Emirates | 94 |
| AF | Afghanistan | 100 |
| AG | Antigua and Barbuda | 11 |
| AI | Anguilla | 14 |
| AL | Albania | 72 |
| AM | Armenia | 80 |
| AO | Angola | 181 |
| AR | Argentina | 636 |
| AS | American Samoa | 4 |
| AT | Austria | 226 |
| AU | Australia | 1,495 |
| AW | Aruba | 12 |
| AX | Aland Islands | 3 |
| AZ | Azerbaijan | 134 |
| BA | Bosnia and Herzegovina | 117 |
| BB | Barbados | 11 |
| BD | Bangladesh | 183 |
| BE | Belgium | 686 |
| BF | Burkina Faso | 83 |
| BG | Bulgaria | 138 |
| BH | Bahrain | 12 |
| BI | Burundi | 26 |
| BJ | Benin | 76 |
| BL | Saint Barthelemy | 1 |
| BM | Bermuda | 10 |
| BN | Brunei | 27 |
| BO | Bolivia | 78 |
| BQ | Bonaire, Saint Eustatius and Saba  | 3 |
| BR | Brazil | 4,423 |
| BS | Bahamas | 34 |
| BT | Bhutan | 23 |
| BW | Botswana | 63 |
| BY | Belarus | 142 |
| BZ | Belize | 13 |
| CA | Canada | 1,375 |
| CC | Cocos Islands | 1 |
| CD | Democratic Republic of the Congo | 119 |
| CF | Central African Republic | 47 |
| CG | Republic of the Congo | 47 |
| CH | Switzerland | 355 |
| CI | Ivory Coast | 851 |
| CK | Cook Islands | 1 |
| CL | Chile | 247 |
| CM | Cameroon | 125 |
| CN | China | 2,896 |
| CO | Colombia | 607 |
| CR | Costa Rica | 76 |
| CU | Cuba | 169 |
| CV | Cabo Verde | 36 |
| CW | Curacao | 6 |
| CX | Christmas Island | 1 |
| CY | Cyprus | 35 |
| CZ | Czechia | 352 |
| DE | Germany | 3,116 |
| DJ | Djibouti | 9 |
| DK | Denmark | 177 |
| DM | Dominica | 11 |
| DO | Dominican Republic | 118 |
| DZ | Algeria | 323 |
| EC | Ecuador | 117 |
| EE | Estonia | 39 |
| EG | Egypt | 251 |
| EH | Western Sahara | 8 |
| ER | Eritrea | 12 |
| ES | Spain | 1,482 |
| ET | Ethiopia | 245 |
| FI | Finland | 342 |
| FJ | Fiji | 15 |
| FK | Falkland Islands | 1 |
| FM | Micronesia | 6 |
| FO | Faroe Islands | 6 |
| FR | France | 2,076 |
| GA | Gabon | 32 |
| GB | United Kingdom | 1,925 |
| GD | Grenada | 7 |
| GE | Georgia | 59 |
| GF | French Guiana | 10 |
| GG | Guernsey | 11 |
| GH | Ghana | 115 |
| GI | Gibraltar | 3 |
| GL | Greenland | 5 |
| GM | Gambia | 66 |
| GN | Guinea | 63 |
| GP | Guadeloupe | 22 |
| GQ | Equatorial Guinea | 14 |
| GR | Greece | 284 |
| GS | South Georgia and the South Sandwich Islands | 1 |
| GT | Guatemala | 205 |
| GU | Guam | 21 |
| GW | Guinea-Bissau | 39 |
| GY | Guyana | 15 |
| HK | Hong Kong | 266 |
| HN | Honduras | 158 |
| HR | Croatia | 77 |
| HT | Haiti | 52 |
| HU | Hungary | 382 |
| ID | Indonesia | 489 |
| IE | Ireland | 152 |
| IL | Israel | 177 |
| IM | Isle of Man | 21 |
| IN | India | 6,596 |
| IQ | Iraq | 117 |
| IR | Iran | 919 |
| IS | Iceland | 14 |
| IT | Italy | 2,079 |
| JE | Jersey | 3 |
| JM | Jamaica | 44 |
| JO | Jordan | 76 |
| JP | Japan | 1,800 |
| KE | Kenya | 234 |
| KG | Kyrgyzstan | 62 |
| KH | Cambodia | 125 |
| KI | Kiribati | 3 |
| KM | Comoros | 19 |
| KN | Saint Kitts and Nevis | 14 |
| KP | North Korea | 118 |
| KR | South Korea | 155 |
| KW | Kuwait | 23 |
| KY | Cayman Islands | 45 |
| KZ | Kazakhstan | 207 |
| LA | Laos | 34 |
| LB | Lebanon | 30 |
| LC | Saint Lucia | 10 |
| LI | Liechtenstein | 11 |
| LK | Sri Lanka | 72 |
| LR | Liberia | 26 |
| LS | Lesotho | 28 |
| LT | Lithuania | 71 |
| LU | Luxembourg | 33 |
| LV | Latvia | 52 |
| LY | Libya | 104 |
| MA | Morocco | 309 |
| MC | Monaco | 5 |
| MD | Moldova | 69 |
| ME | Montenegro | 26 |
| MF | Saint Martin | 3 |
| MG | Madagascar | 139 |
| MH | Marshall Islands | 25 |
| MK | North Macedonia | 90 |
| ML | Mali | 72 |
| MM | Myanmar | 256 |
| MN | Mongolia | 35 |
| MO | Macao | 6 |
| MP | Northern Mariana Islands | 2 |
| MQ | Martinique | 17 |
| MR | Mauritania | 59 |
| MS | Montserrat | 3 |
| MT | Malta | 65 |
| MU | Mauritius | 65 |
| MV | Maldives | 19 |
| MW | Malawi | 34 |
| MX | Mexico | 1,825 |
| MY | Malaysia | 530 |
| MZ | Mozambique | 88 |
| NA | Namibia | 44 |
| NC | New Caledonia | 13 |
| NE | Niger | 64 |
| NF | Norfolk Island | 1 |
| NG | Nigeria | 482 |
| NI | Nicaragua | 76 |
| NL | The Netherlands | 584 |
| NO | Norway | 121 |
| NP | Nepal | 54 |
| NR | Nauru | 7 |
| NU | Niue | 1 |
| NZ | New Zealand | 238 |
| OM | Oman | 36 |
| PA | Panama | 69 |
| PE | Peru | 305 |
| PF | French Polynesia | 12 |
| PG | Papua New Guinea | 31 |
| PH | Philippines | 1,382 |
| PK | Pakistan | 511 |
| PL | Poland | 768 |
| PM | Saint Pierre and Miquelon | 2 |
| PN | Pitcairn | 1 |
| PR | Puerto Rico | 94 |
| PS | Palestinian Territory | 119 |
| PT | Portugal | 544 |
| PW | Palau | 18 |
| PY | Paraguay | 67 |
| QA | Qatar | 37 |
| RE | Reunion | 26 |
| RO | Romania | 788 |
| RS | Serbia | 110 |
| RU | Russia | 2,759 |
| RW | Rwanda | 49 |
| SA | Saudi Arabia | 144 |
| SB | Solomon Islands | 19 |
| SC | Seychelles | 11 |
| SD | Sudan | 99 |
| SE | Sweden | 282 |
| SG | Singapore | 95 |
| SH | Saint Helena | 3 |
| SI | Slovenia | 213 |
| SJ | Svalbard and Jan Mayen | 2 |
| SK | Slovakia | 150 |
| SL | Sierra Leone | 49 |
| SM | San Marino | 11 |
| SN | Senegal | 119 |
| SO | Somalia | 64 |
| SR | Suriname | 25 |
| SS | South Sudan | 22 |
| ST | Sao Tome and Principe | 5 |
| SV | El Salvador | 74 |
| SX | Sint Maarten | 5 |
| SY | Syria | 117 |
| SZ | Eswatini | 10 |
| TC | Turks and Caicos Islands | 2 |
| TD | Chad | 68 |
| TF | French Southern Territories | 1 |
| TG | Togo | 32 |
| TH | Thailand | 450 |
| TJ | Tajikistan | 64 |
| TK | Tokelau | 3 |
| TL | Timor Leste | 21 |
| TM | Turkmenistan | 91 |
| TN | Tunisia | 237 |
| TO | Tonga | 5 |
| TR | Turkey | 911 |
| TT | Trinidad and Tobago | 22 |
| TV | Tuvalu | 6 |
| TW | Taiwan | 80 |
| TZ | Tanzania | 313 |
| UA | Ukraine | 1,053 |
| UG | Uganda | 163 |
| US | United States | 7,562 |
| UY | Uruguay | 58 |
| UZ | Uzbekistan | 142 |
| VA | Vatican | 1 |
| VC | Saint Vincent and the Grenadines | 7 |
| VE | Venezuela | 237 |
| VG | British Virgin Islands | 1 |
| VI | U.S. Virgin Islands | 4 |
| VN | Vietnam | 459 |
| VU | Vanuatu | 8 |
| WF | Wallis and Futuna | 3 |
| WS | Samoa | 13 |
| XK | Kosovo | 35 |
| YE | Yemen | 34 |
| YT | Mayotte | 27 |
| ZA | South Africa | 594 |
| ZM | Zambia | 95 |
| ZW | Zimbabwe | 46 |
