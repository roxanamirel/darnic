export const THEMES = ["plain", "christmas", "winter", "easter", "school", "care"];

// Picker swatches; the full looks live in globals.css under [data-campaign-theme].
export const SWATCHES = {
  plain: "var(--bg)",
  christmas: "radial-gradient(circle at 80% 20%, #f2c14e 0 3px, transparent 4px), #173f2c",
  winter: "radial-gradient(circle at 80% 20%, #fff 0 3px, transparent 4px), linear-gradient(160deg, #1f3b5c, #2c5d86)",
  easter: "linear-gradient(135deg, #fdf1c7, #f9d9e3 60%, #d9ecd6)",
  school: "linear-gradient(90deg, #e2574c 0 20%, #f2c14e 20% 40%, #6cc28f 40% 60%, #5b9bd5 60% 80%, #a77bd0 80%) top / 100% 6px no-repeat, #263544",
  care: "linear-gradient(90deg, #c08a68, #e6c3a8) bottom / 100% 3px no-repeat, linear-gradient(160deg, #fffaf3, #f7e3d8)",
};
