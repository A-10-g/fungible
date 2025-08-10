use actix_web::{web, App, HttpServer, middleware::Logger};
use actix_cors::Cors;

mod models;
mod handlers;
mod state;

use state::AppState;
use std::env;

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    env_logger::init();

    let app_state = web::Data::new(AppState::new());

    let host = env::var("HOST").unwrap_or_else(|_| "127.0.0.1".to_string());
    let port: u16 = env::var("PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(8080);

    println!("🚀 Fungible Token Backend starting on http://{}:{}", host, port);

    HttpServer::new(move || {
        let cors = Cors::default()
            .allow_any_origin()
            .allow_any_method()
            .allow_any_header();

        App::new()
            .app_data(app_state.clone())
            .wrap(cors)
            .wrap(Logger::default())
            .route("/", web::get().to(handlers::health_check))
            .route("/token/info", web::get().to(handlers::get_token_info))
            .route("/register", web::post().to(handlers::register_user))
            .route("/balance/{user_id}", web::get().to(handlers::get_balance))
            .route("/total_supply", web::get().to(handlers::get_total_supply))
            .route("/transfer", web::post().to(handlers::transfer_tokens))
            .route("/mint", web::post().to(handlers::mint_tokens))
            .route("/users", web::get().to(handlers::get_all_users))
    })
    .bind((host.as_str(), port))?
    .run()
    .await
}
