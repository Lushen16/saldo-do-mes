// JavaScript, prepare-android.mjs, Node 22, configura o projeto Android gerado
import {readFileSync,writeFileSync} from 'node:fs'
const file='src-tauri/gen/android/app/src/main/AndroidManifest.xml'
const xml=readFileSync(file,'utf8')
if(!xml.includes('android:allowBackup=')){
 writeFileSync(file,xml.replace('<application','<application\n        android:allowBackup="false"'))
}
