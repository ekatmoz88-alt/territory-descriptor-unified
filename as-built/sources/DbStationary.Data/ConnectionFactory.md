# ConnectionFactory — SQLite connection

**Source:** `DbStationary.Data/ConnectionFactory.cs`  
**Namespace:** `DbStationary.Data`  
**Database file:** `MainDB.db3`  
**Provider:** `System.Data.SQLite`

## Purpose

`ConnectionFactory` creates and opens the SQLite connection used by the `DbStationary.Data` layer. The implementation uses a singleton-style factory and returns the same `SQLiteConnection` instance from each call to `GetConnection()`.

## Source code

The listing below is the source file preserved in this repository.

```csharp
using System.Data.SQLite;

namespace DbStationary.Data
{
    /// <summary>
    /// This is a template for creating a connection factor.  It is not 
    /// required, but it does make your life easier if you do.
    /// </summary>
    public class ConnectionFactory
    {
        private static ConnectionFactory _instance;

        internal string ConnectionString = "Data Source=" +
                                            System.IO.Path.GetDirectoryName(
                                                System.Reflection.Assembly.GetExecutingAssembly().GetName().CodeBase) +
                                            "\\MainDB.db3;Version=3;";

        private readonly SQLiteConnection _connection;

        private ConnectionFactory()
        {
            var connStr = ConnectionString.Replace(@"file:\\", "");
            _connection = new SQLiteConnection(connStr);
            _connection.Open();
        }

        public static SQLiteConnection GetConnection()
        {
            if (_instance == null)
            {
                _instance = new ConnectionFactory();
            }
            return _instance._connection;
        }
    }
}
```

[Open the original C# source file](https://github.com/ekatmoz88-alt/territory-descriptor-unified/blob/main/as-built/sources/DbStationary.Data/ConnectionFactory.cs).

## Observed behavior

1. The factory stores its instance in the static field `_instance`.
2. The connection string points to `MainDB.db3`, using the directory derived from the executing assembly's `CodeBase`.
3. The private constructor removes the `file:\\` prefix from the connection string, creates a `SQLiteConnection` and calls `Open()`.
4. `GetConnection()` creates the factory on first access and returns its stored connection.
5. Subsequent calls return the same `SQLiteConnection` object.

## As-built characteristics

| Aspect | Observed implementation |
| --- | --- |
| Data provider | `System.Data.SQLite` |
| Database file | `MainDB.db3` |
| Creation pattern | Singleton-style lazy initialization |
| Connection lifetime | Opened in the factory constructor |
| Access method | Static `GetConnection()` |
| Reuse | One shared connection instance |
| Explicit close/dispose | No close or dispose method is implemented in this class |
| Thread synchronization | No locking is implemented around singleton initialization |

## Implementation notes

- The singleton initialization is not synchronized. Concurrent first calls can race.
- The same open connection is shared by all callers of `GetConnection()`; callers do not receive independent connections.
- This class does not expose an explicit connection shutdown or disposal method.
- The path is derived from `Assembly.GetExecutingAssembly().GetName().CodeBase` and then modified as a string. The implementation therefore depends on the returned URI/path format.

These are observations about the source code, not claims about runtime failures. No connection pool, thread-safety guarantee or independent-connection management is implemented in this class.

## Related components

- [SQLite Data Access Layer](../../sqlite-data-layer.md)
- [Data access review](../../docs/data-access-review.md)
- [SQLiteCommandEx.cs](SQLiteCommandEx.cs)
- [SQLiteDataReaderEx.cs](SQLiteDataReaderEx.cs)
- [SQLiteMaps.cs](SQLiteMaps.cs)
