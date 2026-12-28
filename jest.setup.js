// テスト中は開発者向けログ（console.log / warn / error）を出さない。
// 運試しを5万回試すテストなどで、GitHub Actions のログが数十万行になるのを防ぐ。
// ログの中身を確認したいときは、この3行を一時的にコメントアウトする。
jest.spyOn(console, 'log').mockImplementation(() => {});
jest.spyOn(console, 'warn').mockImplementation(() => {});
jest.spyOn(console, 'error').mockImplementation(() => {});
