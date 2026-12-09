alter table campaigns drop constraint campaigns_theme_check;
alter table campaigns add constraint campaigns_theme_check
  check (theme in ('plain', 'christmas', 'winter', 'easter', 'school', 'care', 'renovation'));
