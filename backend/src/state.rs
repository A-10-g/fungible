use std::collections::HashMap;
use std::sync::Mutex;
use crate::models::{TokenInfo, TokenState};

pub struct AppState {
    pub token_state: Mutex<TokenState>,
}

impl AppState {
    pub fn new() -> Self {
        let creator_id = "admin".to_string();
        let initial_supply = 1_000_000u64;

        let token_info = TokenInfo {
            name: "EduCoin".to_string(),
            symbol: "EDU".to_string(),
            total_supply: initial_supply,
            creator_id: creator_id.clone(),
        };

        let mut balances = HashMap::new();
        balances.insert(creator_id.clone(), initial_supply);

        let token_state = TokenState {
            info: token_info,
            balances,
        };

        Self {
            token_state: Mutex::new(token_state),
        }
    }
}
