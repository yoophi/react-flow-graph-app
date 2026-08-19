use crate::application::GreetingService;

#[tauri::command]
pub fn greet(name: String) -> String {
    GreetingService::greet(name.trim())
}
