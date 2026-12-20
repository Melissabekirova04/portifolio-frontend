# Travel Planner

[Åbn den deployede hjemmeside](https://157.230.115.167/)

Travel Planner er en rejseplanlægger til ture i Danmark, Norge og Sverige. På hjemmesiden kan du søge efter fly, finde overnatning og få inspiration til oplevelser på din destination. Du kan vælge fly og hotel i den rækkefølge, der passer dig, og løbende se dine valg i rejseplanen og budgettet.

## Hvad kan du gøre på hjemmesiden?

- **Søg efter fly.** Vælg afgangs- og ankomstlufthavn, datoer for ud- og hjemrejse og antal voksne. Når du vælger et fly fra søgeresultaterne, bliver det tilføjet til din rejseplan.
- **Find overnatning.** Søg efter hoteller ud fra by, datoer og antal voksne. På hotellets detaljeside kan du læse om beliggenheden og se, hvad der ligger i nærheden. Vælger du et hotel, bliver den beregnede pris lagt til dit budget.
- **Find aktiviteter og tjek vejret.** Se forslag til oplevelser på destinationen, og brug vejrudsigten til at planlægge, hvad du vil lave på turen.
- **Få overblik over rejsen.** Se dit valgte fly og hotel samlet i rejseplanen. Budgettet opdateres, når du tilføjer eller fjerner et fly eller et hotel.

Hotelpriserne på siden er estimater baseret på antal nætter og værelser. Hjemmesiden bruges til at planlægge rejsen og beregne et budget. Selve købet eller reservationen foregår hos udbyderen.

## Sådan er projektet bygget

Frontenden er bygget med **React og Vite**. React viser formularer og søgeresultater og holder styr på brugerens valg, så rejseplanen og budgettet opdateres undervejs.

Frontenden kommunikerer med et **REST API** i en Java-backend bygget med **Javalin** og **PostgreSQL**. Backenden bruger **Duffel** til flysøgning og **Open-Meteo** til vejrdata.

Ved push til `main` bygger **GitHub Actions** frontenden og deployer den til **DigitalOcean**. **Caddy** serverer hjemmesiden og videresender kald til `/api` til backenden.