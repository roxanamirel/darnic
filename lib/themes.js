export const THEMES = ["plain", "christmas", "winter", "easter", "school", "care", "renovation"];

// Picker swatches; the full looks live in globals.css under [data-campaign-theme].
export const SWATCHES = {
  plain: "var(--bg)",
  christmas: "radial-gradient(circle at 80% 20%, #f2c14e 0 3px, transparent 4px), #173f2c",
  winter: "radial-gradient(circle at 80% 20%, #fff 0 3px, transparent 4px), linear-gradient(160deg, #1f3b5c, #2c5d86)",
  easter: "linear-gradient(135deg, #fdf1c7, #f9d9e3 60%, #d9ecd6)",
  school: "linear-gradient(90deg, #e2574c 0 20%, #f2c14e 20% 40%, #6cc28f 40% 60%, #5b9bd5 60% 80%, #a77bd0 80%) top / 100% 6px no-repeat, #263544",
  renovation: "repeating-linear-gradient(90deg, #3a2f12 0 1px, transparent 1px 6px) top / 100% 4px no-repeat, linear-gradient(#f5c542 0 0) top / 100% 7px no-repeat, linear-gradient(rgb(255 255 255 / 0.12) 1px, transparent 1px) 0 0 / 8px 8px, linear-gradient(90deg, rgb(255 255 255 / 0.12) 1px, transparent 1px) 0 0 / 8px 8px, #1f4e79",
  care: "linear-gradient(90deg, #c08a68, #e6c3a8) bottom / 100% 3px no-repeat, linear-gradient(160deg, #fffaf3, #f7e3d8)",
};
