use actix_web::{web, HttpResponse, Result};
use crate::models::{ApiResponse, TransferRequest, MintRequest, User};
use uuid::Uuid;

const INITIAL_GRANT: u64 = 100;
use crate::state::AppState;

pub async fn health_check() -> Result<HttpResponse> {
    Ok(HttpResponse::Ok().json(ApiResponse::success(
        "Fungible Token Backend is running!",
        "OK"
    )))
}

pub async fn get_token_info(data: web::Data<AppState>) -> Result<HttpResponse> {
    let state = data.token_state.lock().unwrap();
    Ok(HttpResponse::Ok().json(ApiResponse::success(
        "Token info retrieved successfully",
        &state.info
    )))
}

pub async fn register_user(
    data: web::Data<AppState>,
) -> Result<HttpResponse> {
    let mut state = data.token_state.lock().unwrap();

    let new_user_id = Uuid::new_v4().to_string();
    let grant_amount = INITIAL_GRANT;

    let creator_id = state.info.creator_id.clone();
    let creator_balance = *state.balances.get(&creator_id).unwrap_or(&0);

    if creator_balance < grant_amount {
        return Ok(HttpResponse::BadRequest().json(ApiResponse::<()>::error(
            "Insufficient faucet funds from creator"
        )));
    }

    // Deduct from creator and assign to new user
    state.balances.insert(creator_id, creator_balance - grant_amount);
    state.balances.insert(new_user_id.clone(), grant_amount);

    let user = User {
        id: new_user_id,
        balance: grant_amount,
    };

    Ok(HttpResponse::Ok().json(ApiResponse::success(
        "User registered successfully with initial grant",
        user
    )))
}

pub async fn get_balance(
    path: web::Path<String>,
    data: web::Data<AppState>,
) -> Result<HttpResponse> {
    let user_id = path.into_inner();
    let state = data.token_state.lock().unwrap();

    let balance = state.balances.get(&user_id).unwrap_or(&0);

    let user = User {
        id: user_id,
        balance: *balance,
    };

    Ok(HttpResponse::Ok().json(ApiResponse::success(
        "Balance retrieved successfully",
        user
    )))
}

pub async fn get_total_supply(data: web::Data<AppState>) -> Result<HttpResponse> {
    let state = data.token_state.lock().unwrap();
    Ok(HttpResponse::Ok().json(ApiResponse::success(
        "Total supply retrieved successfully",
        state.info.total_supply
    )))
}

pub async fn transfer_tokens(
    req: web::Json<TransferRequest>,
    data: web::Data<AppState>,
) -> Result<HttpResponse> {
    let mut state = data.token_state.lock().unwrap();

    // Check if sender has enough balance
    let sender_balance = state.balances.get(&req.from).unwrap_or(&0);

    if *sender_balance < req.amount {
        return Ok(HttpResponse::BadRequest().json(ApiResponse::<()>::error(
            "Not enough tokens!"
        )));
    }

    // Update balances
    let new_sender_balance = sender_balance - req.amount;
    state.balances.insert(req.from.clone(), new_sender_balance);

    let receiver_balance = state.balances.get(&req.to).unwrap_or(&0);
    let new_receiver_balance = receiver_balance + req.amount;
    state.balances.insert(req.to.clone(), new_receiver_balance);

    Ok(HttpResponse::Ok().json(ApiResponse::success(
        &format!("Successfully transferred {} tokens to {}", req.amount, req.to),
        ()
    )))
}

pub async fn mint_tokens(
    req: web::Json<MintRequest>,
    data: web::Data<AppState>,
) -> Result<HttpResponse> {
    let mut state = data.token_state.lock().unwrap();

    // Check if caller is the creator
    if req.caller_id != state.info.creator_id {
        return Ok(HttpResponse::Forbidden().json(ApiResponse::<()>::error(
            "Only the creator can mint tokens"
        )));
    }

    // Update total supply
    state.info.total_supply += req.amount;

    // Update recipient balance
    let current_balance = state.balances.get(&req.to).unwrap_or(&0);
    let new_balance = current_balance + req.amount;
    state.balances.insert(req.to.clone(), new_balance);

    Ok(HttpResponse::Ok().json(ApiResponse::success(
        &format!("Successfully minted {} tokens to {}", req.amount, req.to),
        ()
    )))
}

pub async fn get_all_users(data: web::Data<AppState>) -> Result<HttpResponse> {
    let state = data.token_state.lock().unwrap();

    let users: Vec<User> = state.balances
        .iter()
        .map(|(id, balance)| User {
            id: id.clone(),
            balance: *balance,
        })
        .collect();

    Ok(HttpResponse::Ok().json(ApiResponse::success(
        "Users retrieved successfully",
        users
    )))
}
