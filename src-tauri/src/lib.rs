pub mod application;
pub mod domain;
mod inbound;
pub mod infrastructure;
pub mod ports;

use inbound::tauri_commands::greet;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("error while running Tauri application");
}
