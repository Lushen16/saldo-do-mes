// Rust, lib.rs, Tauri 2, Android e desktop
use tauri::Manager;
use rusqlite::Connection;

fn open_db(app: &tauri::AppHandle) -> Result<Connection,String> {
    let path = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&path).map_err(|e| e.to_string())?;
    let db = Connection::open(path.join("saldo.sqlite")).map_err(|e| e.to_string())?;
    db.execute_batch("CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY, entries TEXT NOT NULL);
                      INSERT OR IGNORE INTO ledger VALUES(1, '[]');").map_err(|e| e.to_string())?;
    Ok(db)
}

#[tauri::command]
fn load_ledger(app: tauri::AppHandle) -> Result<String,String> {
    open_db(&app)?.query_row("SELECT entries FROM ledger WHERE id=1", [], |row| row.get(0))
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn save_ledger(app: tauri::AppHandle, data: String) -> Result<(),String> {
    serde_json::from_str::<Vec<serde_json::Value>>(&data).map_err(|e| e.to_string())?;
    open_db(&app)?.execute("UPDATE ledger SET entries=?1 WHERE id=1", [data])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![load_ledger, save_ledger])
        .run(tauri::generate_context!())
        .expect("Falha ao iniciar o aplicativo");
}
