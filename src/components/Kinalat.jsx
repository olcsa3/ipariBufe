import { useState, useEffect, useRef } from "react";
import { Container, Button, Offcanvas, Badge } from "react-bootstrap";
import styles from "./Kinalat.module.css";
import Swal from "sweetalert2";

import sajtosZsemle from "../img/sajtos_zsemle.png";
import pizzacsiga from "../img/pizzacsiga.png";
import pizzaszeletSajtos from "../img/pizzaszelet_sajtos.png";
import pizzaszeletKukoricas from "../img/pizzaszelet_kukoricas.png";
import sonkasBagett from "../img/sonkas_sajtos_bagett.png";
import szalamisBagett from "../img/szalamis_bagett.png";
import csokisTart from "../img/csokis_tart.png";
import brownie from "../img/brownie.png";
import makosCsiga from "../img/makos_csiga.png";

const MIN_DB = 0;
const MAX_DB = 10;

const TERMEKEK = [
  { id: "sajtos-zsemle", nev: "Pogácsa", kep: sajtosZsemle, ar: 450 },
  { id: "pizzacsiga", nev: "Pizzacsiga", kep: pizzacsiga, ar: 650 },
  {
    id: "pizzaszelet-sajtos",
    nev: "Sajtos pizzaszelet",
    kep: pizzaszeletSajtos,
    ar: 650,
  },
  {
    id: "pizzaszelet-kukoricas",
    nev: "Kukoricás pizzaszelet",
    kep: pizzaszeletKukoricas,
    ar: 650,
  },
  {
    id: "sonkas-melegszendvics",
    nev: "Sonkás-sajtos melegszendvics",
    kep: sonkasBagett,
    ar: 830,
  },
  {
    id: "szalamis-melegszendvics",
    nev: "Szalámis melegszendvics",
    kep: szalamisBagett,
    ar: 830,
  },
  { id: "csokis-tart", nev: "Csokoládés tart", kep: csokisTart, ar: 600 },
  { id: "brownie", nev: "Brownie", kep: brownie, ar: 650 },
  { id: "makos-csiga", nev: "Kakaós csiga", kep: makosCsiga, ar: 650 },
];

export default function Kinalat() {
  const [mennyisegek, setMennyisegek] = useState({});
  const [kosarNyitva, setKosarNyitva] = useState(false);

  const kosarGombRef = useRef(null);

  useEffect(() => {
    const frissitPozicio = () => {
      const gomb = kosarGombRef.current;
      const footer = document.querySelector("footer, [class*='footer' i]");
      if (!gomb || !footer) return;

      const footerTop = footer.getBoundingClientRect().top;
      const ablakMagassag = window.innerHeight;

      if (footerTop < ablakMagassag) {
        gomb.style.bottom = `${ablakMagassag - footerTop + 28}px`;
      } else {
        gomb.style.bottom = "28px";
      }
    };

    frissitPozicio();
    window.addEventListener("scroll", frissitPozicio, { passive: true });
    window.addEventListener("resize", frissitPozicio);

    return () => {
      window.removeEventListener("scroll", frissitPozicio);
      window.removeEventListener("resize", frissitPozicio);
    };
  });

  const kosarElemek = TERMEKEK.filter(
    (termek) => (mennyisegek[termek.id] ?? 0) > 0
  ).map((termek) => {
    const db = mennyisegek[termek.id];
    return {
      ...termek,
      db,
      reszosszeg: db * termek.ar,
    };
  });

  const osszesDarab = kosarElemek.reduce((sum, item) => sum + item.db, 0);
  const vegosszeg = kosarElemek.reduce((sum, item) => sum + item.reszosszeg, 0);

  const handleSubmit = (e) => {
    e?.preventDefault();

    if (osszesDarab === 0) {
      Swal.fire({
        icon: "warning",
        title: "Üres a kosár",
        text: "Nincs semmi a kosaradban!",
      });
      return;
    }

    setKosarNyitva(false);
    setMennyisegek({});

    Swal.fire({
      icon: "success",
      title: "Siker!",
      text: `Rendelés leadva! Végösszeg: ${vegosszeg.toLocaleString("hu-HU")} Ft`,
    });
  };

  const modosit = (id, valtozas) => {
    setMennyisegek((elozo) => {
      const jelenlegi = elozo[id] ?? 0;
      const uj = Math.min(MAX_DB, Math.max(MIN_DB, jelenlegi + valtozas));
      return { ...elozo, [id]: uj };
    });
  };

  const torolTermek = (id) => {
    setMennyisegek((elozo) => ({ ...elozo, [id]: 0 }));
  };

  return (
    <div className={styles.kinalat}>
      <Container>
        <h1 className={styles.cim}>Kínálat</h1>

        <ul className={styles.lista}>
          {TERMEKEK.map((termek) => {
            const db = mennyisegek[termek.id] ?? 0;
            return (
              <li key={termek.id} className={styles.sor}>
                <img className={styles.kep} src={termek.kep} alt={termek.nev} />

                <div>
                  <h2 className={styles.nev}>{termek.nev}</h2>
                  <p className={styles.ar}>{termek.ar} Ft</p>
                </div>

                <div
                  className={styles.mennyiseg}
                  aria-label={`${termek.nev} mennyisége`}
                >
                  <Button
                    className={styles.gomb}
                    variant="outline-dark"
                    onClick={() => modosit(termek.id, -1)}
                    disabled={db <= MIN_DB}
                    aria-label={`${termek.nev}: eggyel kevesebb`}
                  >
                    −
                  </Button>

                  <span className={styles.szam} aria-live="polite">
                    {db}
                  </span>
                  <Button
                    className={styles.gomb}
                    variant="outline-dark"
                    onClick={() => modosit(termek.id, 1)}
                    disabled={db >= MAX_DB}
                    aria-label={`${termek.nev}: eggyel több`}
                    title={
                      db >= MAX_DB
                        ? "Egy termékből legfeljebb 10 darab rendelhető"
                        : undefined
                    }
                  >
                    +
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
      
      {/* Kosár */}
      <button
        ref={kosarGombRef}
        type="button"
        className={styles.kosarLebegoGomb}
        onClick={() => setKosarNyitva(true)}
        aria-label="Kosár megnyitása"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          fill="currentColor"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5M3.102 4l1.313 7h8.17l1.313-7zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2m7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2" />
        </svg>
        <span>Kosár</span>
        {osszesDarab > 0 && (
          <Badge bg="warning" text="dark" className={styles.kosarBadge}>
            {osszesDarab}
          </Badge>
        )}
      </button>


      {/* Kosár nyitva */}
      <Offcanvas show={kosarNyitva} 
      onHide={() => setKosarNyitva(false)} 
      placement="end"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Kosarad ({osszesDarab} db)</Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body className="d-flex flex-column">
          {kosarElemek.length === 0 ? (
            <p className="text-muted my-auto text-center">
              A kosarad jelenleg üres. Válassz valamit a kínálatból!
            </p>
          ) : (
            <>
              <ul className={styles.kosarLista}>
                {kosarElemek.map((item) => (
                  <li key={item.id} className={styles.kosarSor}>
                    
                    <img src={item.kep} alt={item.nev} className={styles.kosarKep}/>

                    <div className={styles.kosarInfo}>

                      <div className={styles.kosarNev}>{item.nev}</div>
                      <div className={styles.kosarAr}>
                        {item.reszosszeg.toLocaleString("hu-HU")} Ft
                      </div>

                    </div>

                    <div className={styles.kosarVezerlok}>
                      <Button
                        size="sm"
                        variant="outline-dark"
                        onClick={() => modosit(item.id, -1)}
                      >
                        −
                      </Button>
                      <span className={styles.kosarDb}>{item.db}</span>
                      <Button size="sm" variant="outline-dark"
                        onClick={() => modosit(item.id, 1)}
                        disabled={item.db >= MAX_DB}
                        >
                        +
                      </Button>
                      <Button size="sm" variant="outline-danger" 
                        onClick={() => torolTermek(item.id)}
                        aria-label={`${item.nev} törlése`}
                        >
                        ×
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className={styles.kosarOsszegzes}>
                <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                  <span>Végösszeg:</span>
                  <span>{vegosszeg.toLocaleString("hu-HU")} Ft</span>
                </div>
                <Button variant="dark" className="w-100 py-2" onClick={handleSubmit}>
                  Rendelés leadása
                </Button>
              </div>
            </>
          )}
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  );
}