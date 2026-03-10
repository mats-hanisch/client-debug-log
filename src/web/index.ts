import { SocketClient } from './SocketClient';
import { DataStore } from './DataStore';
import { View } from './View';
import { Presenter } from './Presenter';


function main(): void {
    // create components
    const socketClient = new SocketClient();
    const dataStore = new DataStore(socketClient);
    const view = new View();
    const presenter = new Presenter(socketClient, dataStore, view);
    
    // run presenter
    presenter.run();
}


main();
