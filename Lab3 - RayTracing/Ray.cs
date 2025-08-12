using OpenTK.Graphics.OpenGL4;
using OpenTK.Mathematics;
using OpenTK.Windowing.Common;
using OpenTK.Windowing.Desktop;
using OpenTK.Windowing.GraphicsLibraryFramework;

namespace RayTracing
{
	public class View : GameWindow
	{
		int BasicProgramID;
		int BasicVertexShader;
		int BasicFragmentShader;

		float width, height;

		Vector3 lightPosition = new Vector3(0.0f, 2.0f, -4.0f);
		float lightMovementSpeed = 5.0f;
		// Переменная для хранения адреса uniform-переменной в шейдере
		int lightPosLocation;
		public List<Vector3> vertices = new List<Vector3>()
		{
			new Vector3(-1f,1f,-1f),
			new Vector3(1f,1f,-1f),
			new Vector3(1f,-1f,-1f),
			new Vector3(-1f,-1f,-1f),
		};

		public uint[] indices =
		{
			0, 1, 2,
			2, 3, 0
		};

		public int VAO;
		public int VBO;
		public int EBO;

		public View(float width, float height) : base(GameWindowSettings.Default, NativeWindowSettings.Default)
		{
			CenterWindow(new Vector2i((int)width, (int)height));
			this.width = width;
			this.height = height;
		}
		protected override void OnResize(ResizeEventArgs e)
		{
			base.OnResize(e);
			GL.Viewport(0, 0, e.Width, e.Height);
			this.width = e.Width;
			this.height = e.Height;
		}

		void LoadShader(string filename, ShaderType type, int program, out int address)
		{
			address = GL.CreateShader(type); //создает объект шейдера, type = тип

			string shaderSource = "";
			try
			{
				using (StreamReader reader = new StreamReader(filename))
				{
					shaderSource = reader.ReadToEnd(); //считываем кол шейдера
				}
			}
			catch (Exception e)
			{
				Console.WriteLine("Failed to load shader source file: " + e.Message);
			}

			GL.ShaderSource(address, shaderSource); //загружает исходный код в созданный шейдерный объект
			GL.CompileShader(address); //компиляция шейдера, передача дескриптора
			GL.AttachShader(program, address); //перед добавлением в конвейер OpenGL скомпонуем шейдерную программу
			Console.WriteLine(GL.GetShaderInfoLog(address));
		}

		void InitShaders() //инициализация шейдеров
		{
			BasicProgramID = GL.CreateProgram();
			LoadShader("../../../Shaders/shader.vert", ShaderType.VertexShader, BasicProgramID,
						out BasicVertexShader);		
			LoadShader("../../../Shaders/shader.frag", ShaderType.FragmentShader, BasicProgramID,
						out BasicFragmentShader); //загружаем, компилируем и присоединяем шейдер
			GL.LinkProgram(BasicProgramID);

			int status = 0; //проверка успеха компоновки
			GL.GetProgram(BasicProgramID, GetProgramParameterName.LinkStatus, out status);
			Console.WriteLine(GL.GetProgramInfoLog(BasicProgramID));
		}

		protected override void OnLoad()
		{
			base.OnLoad();

			VAO = GL.GenVertexArray(); //генереруем VAO
			GL.BindVertexArray(VAO); // активируем (текущий)

			VBO = GL.GenBuffer();
			GL.BindBuffer(BufferTarget.ArrayBuffer, VBO); // из списка вершин в VBO
			GL.BufferData(BufferTarget.ArrayBuffer,  vertices.Count * Vector3.SizeInBytes,  vertices.ToArray(), BufferUsageHint.StaticDraw);
			GL.VertexAttribPointer(0, 3, VertexAttribPointerType.Float, false, 0, 0); //отправка в .vert
			GL.EnableVertexArrayAttrib( VAO, 0);
			GL.BindBuffer(BufferTarget.ArrayBuffer, 0); //очищаем буфер

			EBO = GL.GenBuffer();
			GL.BindBuffer(BufferTarget.ElementArrayBuffer, EBO);
			GL.BufferData(BufferTarget.ElementArrayBuffer, indices.Length * sizeof(uint), indices, BufferUsageHint.StaticDraw); //загрузка из indices в EBO
			GL.BindBuffer(BufferTarget.ElementArrayBuffer, 0);

			InitShaders();

			// Получаем адрес uniform-переменной после компиляции и линковки шейдеров
			lightPosLocation = GL.GetUniformLocation(BasicProgramID, "uLightPosition"); // необходим для передачи из переменной в шейдер
			if (lightPosLocation == -1)
			{
				Console.WriteLine("Warning: Uniform 'uLightPosition' not found in shader!");
			}

		}

		protected override void OnRenderFrame(FrameEventArgs args)
		{
			GL.ClearColor(0.1f, 0.1f, 0.1f, 0.1f);
			GL.Clear(ClearBufferMask.ColorBufferBit);


			GL.UseProgram(BasicProgramID); //активируем шейдерную программу 
			if (lightPosLocation != -1)
			{
				GL.Uniform3(lightPosLocation, lightPosition); 
			}
			GL.BindVertexArray(VAO); // активриуем (текущий)
			GL.BindBuffer(BufferTarget.ElementArrayBuffer, EBO);

			GL.DrawElements(PrimitiveType.Triangles, indices.Length, DrawElementsType.UnsignedInt, 0);

			Context.SwapBuffers();
			base.OnRenderFrame(args);
		}

		protected override void OnUpdateFrame(FrameEventArgs args)
		{
			base.OnUpdateFrame(args);

			if (KeyboardState.IsKeyDown(Keys.W))
			{
				lightPosition.Z += lightMovementSpeed * (float)args.Time;
			}
			if (KeyboardState.IsKeyDown(Keys.S))
			{
				lightPosition.Z -= lightMovementSpeed * (float)args.Time;
			}
			if (KeyboardState.IsKeyDown(Keys.A))
			{
				lightPosition.X -= lightMovementSpeed * (float)args.Time;
			}
			if (KeyboardState.IsKeyDown(Keys.D))
			{
				lightPosition.X += lightMovementSpeed * (float)args.Time;
			}
			if (KeyboardState.IsKeyDown(Keys.LeftShift)) 
			{
				lightPosition.Y += lightMovementSpeed * (float)args.Time;
			}
			if (KeyboardState.IsKeyDown(Keys.LeftControl)) 
			{
				lightPosition.Y -= lightMovementSpeed * (float)args.Time;
			}
		}

	}
}
