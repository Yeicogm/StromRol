import { createTheme } from "@mui/material/styles";

/**
 * Tema "La Ficha del Cuaderno" de StromRol.
 *
 * Mundo: una hoja de cuaderno de cuadros impresa sobre papel cálido.
 *  · Papel (#F3F1E9) · superficie de ficha (#FBFAF6) · retícula azul (#B9C6D6)
 *  · Tinta de bolígrago (#1B2B4A) · grafito impreso (#5A5A55) · rojo de corrección (#C0453B)
 *
 * Tipografía: Karla para todo lo impreso (etiquetas, tablas, cuerpo) y
 * Kalam para lo que escribe el jugador a mano (valores de tirada).
 *
 * Nota: los colores semánticos de los dados (raza/clase/nación/total)
 * se exponen además como variables CSS en App.css para los elementos
 * HTML ajenos a MUI (.dado-raza, .dado-clase, ...).
 */
const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1B2B4A", // tinta de bolígrafo
      dark: "#12203A",
      light: "#3A4E72",
      contrastText: "#FBFAF6",
    },
    secondary: {
      main: "#5A5A55", // grafito
      dark: "#43433E",
      light: "#7A7A73",
      contrastText: "#FBFAF6",
    },
    success: { main: "#4F7A46" },
    warning: { main: "#9A6B1F" },
    error: { main: "#C0453B" }, // rojo de corrección
    info: { main: "#3F6C93" },
    background: {
      default: "#F3F1E9", // papel
      paper: "#FBFAF6", // ficha
    },
    text: {
      primary: "#1B2B4A",
      secondary: "#5A5A55",
    },
    divider: "rgba(27, 43, 74, 0.14)",
  },
  typography: {
    fontFamily: '"Karla", "Segoe UI", sans-serif',
    fontSize: 16,
    h1: { fontWeight: 700, letterSpacing: "-0.01em" },
    h2: { fontWeight: 700, letterSpacing: "-0.01em" },
    h3: { fontWeight: 700, letterSpacing: "-0.01em" },
    h4: { fontWeight: 700, letterSpacing: "-0.01em" },
    h5: { fontWeight: 700, letterSpacing: "-0.01em" },
    h6: { fontWeight: 700, letterSpacing: "-0.01em" },
    button: {
      fontWeight: 700,
      textTransform: "none",
      letterSpacing: "0.01em",
    },
    body1: { lineHeight: 1.6 },
    body2: { lineHeight: 1.55 },
  },
  // La forma por defecto del mundo es la casilla impresa: casi sin radio.
  // Las superficies de papel (cards, diálogos, hojas) declaran su radio
  // explícitamente para no heredar el de los controles.
  shape: { borderRadius: 2 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          boxShadow: "none",
          borderRadius: 2,
          "&:hover": { boxShadow: "none" },
        },
        containedPrimary: {
          backgroundColor: "#1B2B4A",
          "&:hover": { backgroundColor: "#12203A" },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: "#FBFAF6",
          border: "1px solid rgba(27, 43, 74, 0.14)",
          boxShadow: "0 1px 2px rgba(27, 43, 74, 0.06)",
          borderRadius: 12,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          border: "1px solid rgba(27, 43, 74, 0.16)",
          borderRadius: 2,
        },
      },
    },
    MuiTextField: {
      defaultProps: { variant: "outlined" },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#FBFAF6",
          borderRadius: 2,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(27, 43, 74, 0.22)",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(27, 43, 74, 0.45)",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderWidth: 2,
            borderColor: "#1B2B4A",
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        icon: { color: "#1B2B4A" },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: { minHeight: 42 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#1B2B4A",
          color: "#FBFAF6",
          fontSize: "0.85rem",
        },
        arrow: { color: "#1B2B4A" },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { backgroundColor: "#1B2B4A", height: 2 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 700,
          minHeight: 44,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          "&.Mui-selected": {
            backgroundColor: "rgba(27, 43, 74, 0.08)",
          },
          "&.Mui-selected:hover": {
            backgroundColor: "rgba(27, 43, 74, 0.12)",
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: "#FBFAF6",
          backgroundImage: "none",
          border: "1px solid rgba(27, 43, 74, 0.18)",
        },
      },
    },
    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          backgroundColor: "#1B2B4A",
          border: "1px solid rgba(27, 43, 74, 0.3)",
        },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          color: "#5A5A55",
          // 5 acciones en 390 px: el ancho mínimo de MUI (80 px) desborda,
          // así que la barra reparte el espacio disponible entre ellas.
          minWidth: 0,
          padding: "0px 4px",
          "&.Mui-selected": { color: "#1B2B4A" },
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          colorScheme: "light",
        },
      },
    },
  },
});

export default theme;
