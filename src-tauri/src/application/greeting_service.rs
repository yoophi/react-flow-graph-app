pub struct GreetingService;

impl GreetingService {
    pub fn greet(name: &str) -> String {
        format!("안녕하세요, {name}님. Tauri 네이티브 브리지가 정상 동작 중입니다.")
    }
}

#[cfg(test)]
mod tests {
    use super::GreetingService;

    #[test]
    fn builds_a_native_greeting() {
        assert!(GreetingService::greet("Builder").contains("Builder"));
    }
}
